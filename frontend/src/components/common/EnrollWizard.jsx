import { useState, useMemo } from 'react';
import { differenceInYears, parseISO } from 'date-fns';
import { AlertTriangle, Printer } from 'lucide-react';
import { calculateInvoiceTotals } from '../../services/rules';
import { formatINR, toPaise } from '../../services/format';
import { DEFAULT_SETTINGS, LEARNER_DOC_TYPES } from '../../services/constants';
import Stepper from './Stepper';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';
import FileUpload from './FileUpload';
import SignaturePad from './SignaturePad';
import InvoiceView from './InvoiceView';
import Button from './Button';

const STEPS = ['Personal', 'Course & Prefs', 'Documents', 'Payment Plan', 'Sign'];

export default function EnrollWizard({
  courses = [],
  settings = DEFAULT_SETTINGS,
  initialEnquiry = null,
  onSubmit,
  onCancel,
  loading = false,
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: initialEnquiry?.name || '',
    phone: initialEnquiry?.phone || '',
    email: initialEnquiry?.email || '',
    date_of_birth: '2000-06-15',
    gender: 'male',
    guardian_name: '',
    guardian_phone: '',
    address: initialEnquiry?.pickup_location ? `${initialEnquiry.pickup_location}, Pune` : '',
    course_id: initialEnquiry?.course_id || courses[1]?.id || courses[0]?.id || 2,
    pickup_required: true,
    pickup_address: initialEnquiry?.pickup_location ? `${initialEnquiry.pickup_location}, Pune` : '',
    preferred_time: initialEnquiry?.preferred_time || '07:00',
    prefers_woman_instructor: false,
    has_learner_licence: Boolean(initialEnquiry?.has_learner_licence),
    ll_number: '',
    documents: [],
    payment_plan: 'split_50_50',
    payment_method: 'UPI',
    reference_no: '',
    custom_pay_rupees: '',
    signature_data_url: '',
    enquiry_id: initialEnquiry?.id || null,
  });

  const [docType, setDocType] = useState('id_proof');
  const [pendingFile, setPendingFile] = useState(null);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const age = useMemo(() => {
    if (!form.date_of_birth) return 21;
    try {
      return differenceInYears(new Date(), parseISO(form.date_of_birth));
    } catch {
      return 21;
    }
  }, [form.date_of_birth]);

  const selectedCourse = courses.find((c) => Number(c.id) === Number(form.course_id)) || courses[0];
  const gstPercent = settings?.gst_percent ?? 18;

  const invoicePreview = useMemo(() => {
    if (!selectedCourse) return null;
    const isWithLicence = selectedCourse.name.toLowerCase().includes('licence');
    const govtFee = isWithLicence ? 200000 : 0;
    const tuition = Math.max(0, selectedCourse.fee - govtFee);
    const items = [{ description: `${selectedCourse.name} Course Tuition Fee`, amount: tuition, gst_applicable: true }];
    if (govtFee > 0) {
      items.push({ description: 'RTO Government LL + DL Official Fees (No GST)', amount: govtFee, gst_applicable: false });
    }
    const totals = calculateInvoiceTotals(items, gstPercent);
    const payNow =
      form.payment_plan === 'full'
        ? totals.total
        : form.payment_plan === 'split_50_50'
        ? Math.round(totals.total / 2)
        : form.payment_plan === 'custom'
        ? toPaise(form.custom_pay_rupees)
        : 0;
    return {
      invoice_no: 'PREVIEW',
      learner_name: form.name || 'New Learner',
      learner_phone: form.phone,
      learner_address: form.address,
      items,
      ...totals,
      paid: payNow,
      balance: Math.max(0, totals.total - payNow),
      issued_at: new Date().toISOString(),
    };
  }, [selectedCourse, gstPercent, form.payment_plan, form.custom_pay_rupees, form.name, form.phone, form.address]);

  const handleAddDoc = () => {
    if (!pendingFile) return;
    set('documents', [
      ...form.documents,
      { doc_type: docType, name: pendingFile.name, file_url: pendingFile.name, dataUrl: pendingFile.dataUrl },
    ]);
    setPendingFile(null);
  };

  const canAdvance = () => {
    if (step === 0) return form.name.trim().length >= 2 && /^[6-9]\d{9}$/.test(form.phone.trim()) && form.address.trim().length >= 4;
    if (step === 1) return Boolean(form.course_id);
    return true;
  };

  const handleFinish = () => {
    onSubmit({
      ...form,
      course_id: Number(form.course_id),
      initial_payment_paise: invoicePreview?.paid || 0,
    });
  };

  return (
    <div className="space-y-6">
      <Stepper steps={STEPS} currentStep={step} onStepClick={(idx) => setStep(idx)} />

      {step === 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Learner Full Name" required value={form.name} onChange={(e) => set('name', e.target.value)} />
            <Input label="Mobile (10 digits)" required value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
            <Input label="Date of Birth" type="date" value={form.date_of_birth} onChange={(e) => set('date_of_birth', e.target.value)} />
            <Select
              label="Gender"
              value={form.gender}
              onChange={(e) => set('gender', e.target.value)}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </div>
          {age < 18 && (
            <div className="flex items-center gap-2 rounded-md border-[2.5px] border-ink bg-warn/30 p-3 text-xs font-bold">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>Learner is under 18 ({age} yrs). Only gearless two-wheeler (50cc) with guardian consent is eligible for LL.</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Guardian Name" value={form.guardian_name} onChange={(e) => set('guardian_name', e.target.value)} />
            <Input label="Guardian Phone" value={form.guardian_phone} onChange={(e) => set('guardian_phone', e.target.value)} />
          </div>
          <Textarea
            label="Residential Address"
            required
            rows={2}
            value={form.address}
            onChange={(e) => {
              set('address', e.target.value);
              if (!form.pickup_address) set('pickup_address', e.target.value);
            }}
          />
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <Select
            label="Driving Course"
            value={form.course_id}
            onChange={(e) => set('course_id', Number(e.target.value))}
            options={courses.map((c) => ({
              value: c.id,
              label: `${c.name} — ${formatINR(c.fee)} (${c.total_lessons} × ${c.lesson_duration} min)`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Preferred Lesson Time" type="time" value={form.preferred_time} onChange={(e) => set('preferred_time', e.target.value)} />
            <Input label="Pickup Address" value={form.pickup_address} onChange={(e) => set('pickup_address', e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={form.pickup_required} onChange={(e) => set('pickup_required', e.target.checked)} className="h-4 w-4 accent-ink" />
              Doorstep Pickup Required
            </label>
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={form.prefers_woman_instructor} onChange={(e) => set('prefers_woman_instructor', e.target.checked)} className="h-4 w-4 accent-ink" />
              Prefer Woman Instructor
            </label>
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={form.has_learner_licence} onChange={(e) => set('has_learner_licence', e.target.checked)} className="h-4 w-4 accent-ink" />
              Already has Learner&apos;s Licence
            </label>
          </div>
          {form.has_learner_licence && (
            <Input label="Existing LL Number" placeholder="MH12LL2026..." value={form.ll_number} onChange={(e) => set('ll_number', e.target.value)} />
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <Select
              label="Document Type"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
              options={LEARNER_DOC_TYPES.map((d) => ({ value: d.key, label: d.label }))}
            />
            <div className="sm:col-span-2">
              <FileUpload label="Upload File (≤ 5 MB)" value={pendingFile} onChange={setPendingFile} />
            </div>
          </div>
          <Button size="sm" variant="accent" disabled={!pendingFile} onClick={handleAddDoc}>
            Add to Enrollment Packet
          </Button>
          {form.documents.length > 0 && (
            <ul className="space-y-2">
              {form.documents.map((d, idx) => (
                <li key={idx} className="flex items-center justify-between rounded border-2 border-ink bg-white px-3 py-2 text-sm font-bold">
                  <span>{d.doc_type.replace('_', ' ').toUpperCase()}: {d.name}</span>
                  <button
                    type="button"
                    className="text-xs text-danger underline cursor-pointer"
                    onClick={() => set('documents', form.documents.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Payment Plan"
              value={form.payment_plan}
              onChange={(e) => set('payment_plan', e.target.value)}
              options={[
                { value: 'split_50_50', label: '50% Joining / 50% Before Test' },
                { value: 'full', label: '100% Full Payment' },
                { value: 'custom', label: 'Custom Partial Amount' },
                { value: 'later', label: 'Record Later (Pay ₹0 now)' },
              ]}
            />
            <Select
              label="Payment Method"
              value={form.payment_method}
              onChange={(e) => set('payment_method', e.target.value)}
              options={[
                { value: 'UPI', label: 'UPI' },
                { value: 'cash', label: 'Cash' },
                { value: 'card', label: 'Card' },
              ]}
            />
            {form.payment_plan === 'custom' ? (
              <Input
                label="Amount Paying Now (₹)"
                type="number"
                value={form.custom_pay_rupees}
                onChange={(e) => set('custom_pay_rupees', e.target.value)}
              />
            ) : (
              <Input
                label="Reference / UPI ID"
                placeholder="Optional ref no."
                value={form.reference_no}
                onChange={(e) => set('reference_no', e.target.value)}
              />
            )}
          </div>
          {invoicePreview && <InvoiceView invoice={invoicePreview} settings={settings} showPrint={false} />}
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <div className="rounded-md border-[3px] border-ink bg-paper p-4 text-sm space-y-1">
            <p className="font-display font-extrabold">Enrollment Declaration</p>
            <p className="text-ink/80">
              I, <strong>{form.name}</strong>, enroll in <strong>{selectedCourse?.name}</strong> at FirstGear Driving School, Pune. I agree to carry my Learner&apos;s Licence during road sessions and give 3+ hours notice for cancellations.
            </p>
          </div>
          <SignaturePad
            value={form.signature_data_url}
            onChange={(url) => set('signature_data_url', url)}
          />
          <div className="flex justify-end no-print">
            <Button size="sm" variant="secondary" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Form
            </Button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t-[3px] border-ink pt-4">
        <div>
          {step > 0 ? (
            <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          ) : (
            onCancel && (
              <Button variant="secondary" onClick={onCancel}>
                Cancel
              </Button>
            )
          )}
        </div>
        <div>
          {step < STEPS.length - 1 ? (
            <Button variant="primary" disabled={!canAdvance()} onClick={() => setStep((s) => s + 1)}>
              Next Step
            </Button>
          ) : (
            <Button variant="accent" loading={loading} onClick={handleFinish}>
              Complete Enrollment
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
