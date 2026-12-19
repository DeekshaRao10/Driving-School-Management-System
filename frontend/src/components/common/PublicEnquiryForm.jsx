import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, CheckCircle2, Info, ArrowUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { publicApi, getApiErrorMessage } from '../../services/api';
import { publicEnquirySchema } from '../../services/validators';

export function EnquiryFormBody({ courses = [], defaultCourseId = '', inModal = false, onDone }) {
  const [submitting, setSubmitting] = useState(false);
  const [resultState, setResultState] = useState(null); // { type: 'success' | 'duplicate', name, phone }

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(publicEnquirySchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      vehicle_interest: 'car',
      course_id: defaultCourseId ? String(defaultCourseId) : '',
      has_learner_licence: false,
      wants_trial: false,
      preferred_time: 'morning',
      pickup_location: '',
      notes: '',
      consent: false,
      company_website: '',
    },
  });

  useEffect(() => {
    if (defaultCourseId) {
      setValue('course_id', String(defaultCourseId));
      const matched = courses.find((c) => Number(c.id) === Number(defaultCourseId));
      if (matched?.vehicle_type) {
        setValue('vehicle_interest', matched.vehicle_type);
      }
    }
  }, [defaultCourseId, courses, setValue]);

  const vehicleInterest = useWatch({ control, name: 'vehicle_interest' });
  const hasLl = useWatch({ control, name: 'has_learner_licence' });
  const wantsTrial = useWatch({ control, name: 'wants_trial' });
  const preferredTime = useWatch({ control, name: 'preferred_time' });
  const notesVal = useWatch({ control, name: 'notes' }) || '';

  const onSubmit = async (vals) => {
    // Silent bot trap
    if (vals.company_website?.trim()) {
      setResultState({ type: 'success', name: vals.name, phone: vals.phone });
      return;
    }

    setSubmitting(true);
    try {
      await publicApi.createEnquiry({
        name: vals.name,
        phone: vals.phone,
        email: vals.email || undefined,
        vehicle_interest: vals.vehicle_interest,
        course_id: vals.course_id ? Number(vals.course_id) : null,
        has_learner_licence: Boolean(vals.has_learner_licence),
        wants_trial: Boolean(vals.wants_trial),
        preferred_time: vals.preferred_time || 'morning',
        pickup_location: vals.pickup_location || '',
        notes: vals.notes || '',
        source: 'website',
      });
      setResultState({ type: 'success', name: vals.name, phone: vals.phone });
    } catch (err) {
      if (err?.response?.status === 409) {
        setResultState({ type: 'duplicate', name: vals.name, phone: vals.phone });
      } else {
        toast.error(getApiErrorMessage(err, 'Could not submit enquiry. Please try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (resultState?.type === 'success') {
    return (
      <div className="py-6 text-center space-y-5">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-success/15 border border-success/30 text-success">
          <CheckCircle2 className="h-7 w-7" strokeWidth={1.5} />
        </span>
        <div className="space-y-2">
          <h3 className="font-[family-name:var(--font-display-home)] text-2xl font-extrabold italic text-text">
            Thanks, {resultState.name}!
          </h3>
          <p className="text-sm text-subtle max-w-sm mx-auto">
            Our team will call you on <span className="text-text font-semibold">{resultState.phone}</span> soon.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/signup" className="btn-red py-2.5 px-5 text-xs">
            Create an account
          </Link>
          {inModal ? (
            <button type="button" onClick={onDone} className="btn-ghost py-2.5 px-5 text-xs">
              Close
            </button>
          ) : (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="btn-ghost py-2.5 px-5 text-xs"
            >
              Back to top <ArrowUp className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (resultState?.type === 'duplicate') {
    return (
      <div className="py-6 text-center space-y-5">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/5 border border-white/15 text-text">
          <Info className="h-7 w-7 text-crimson" strokeWidth={1.5} />
        </span>
        <div className="space-y-2">
          <h3 className="font-[family-name:var(--font-display-home)] text-2xl font-extrabold italic text-text">
            We already have your enquiry.
          </h3>
          <p className="text-sm text-subtle max-w-sm mx-auto">
            We&apos;ll call you soon on <span className="text-text font-semibold">{resultState.phone}</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/signup" className="btn-red py-2.5 px-5 text-xs">
            Create an account
          </Link>
          <button
            type="button"
            onClick={() => setResultState(null)}
            className="btn-ghost py-2.5 px-5 text-xs"
          >
            Edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {/* Hidden anti-bot honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register('company_website')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`enq-name-${inModal ? 'm' : 'p'}`} className="block text-xs font-medium text-subtle mb-1.5">
            Full name *
          </label>
          <input
            id={`enq-name-${inModal ? 'm' : 'p'}`}
            type="text"
            placeholder="Aarav Kulkarni"
            className="dark-input"
            {...register('name')}
          />
          {errors.name && <p className="mt-1.5 text-xs text-error">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor={`enq-phone-${inModal ? 'm' : 'p'}`} className="block text-xs font-medium text-subtle mb-1.5">
            Phone *
          </label>
          <input
            id={`enq-phone-${inModal ? 'm' : 'p'}`}
            type="tel"
            inputMode="numeric"
            placeholder="9823012345"
            className="dark-input"
            {...register('phone')}
          />
          {errors.phone && <p className="mt-1.5 text-xs text-error">{errors.phone.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`enq-email-${inModal ? 'm' : 'p'}`} className="block text-xs font-medium text-subtle mb-1.5">
            Email (optional)
          </label>
          <input
            id={`enq-email-${inModal ? 'm' : 'p'}`}
            type="email"
            placeholder="you@example.com"
            className="dark-input"
            {...register('email')}
          />
          {errors.email && <p className="mt-1.5 text-xs text-error">{errors.email.message}</p>}
        </div>

        <div>
          <span className="block text-xs font-medium text-subtle mb-1.5">I want to learn *</span>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-graphite border border-[var(--color-line)] p-1">
            {[
              { key: 'scooter', label: 'Scooter' },
              { key: 'car', label: 'Car' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setValue('vehicle_interest', opt.key, { shouldValidate: true })}
                className={`py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  vehicleInterest === opt.key
                    ? 'bg-crimson text-white shadow-[0_0_18px_rgba(229,50,45,0.45)]'
                    : 'text-subtle hover:text-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.vehicle_interest && (
            <p className="mt-1.5 text-xs text-error">{errors.vehicle_interest.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`enq-course-${inModal ? 'm' : 'p'}`} className="block text-xs font-medium text-subtle mb-1.5">
            Course
          </label>
          <select
            id={`enq-course-${inModal ? 'm' : 'p'}`}
            className="dark-input"
            {...register('course_id')}
          >
            <option value="">Not sure yet</option>
            {courses.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-subtle mb-1.5">
            Have a learner&apos;s licence? *
          </span>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-graphite border border-[var(--color-line)] p-1">
            {[
              { val: true, label: 'Yes' },
              { val: false, label: 'No' },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => setValue('has_learner_licence', opt.val, { shouldValidate: true })}
                className={`py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  hasLl === opt.val
                    ? 'bg-crimson text-white shadow-[0_0_18px_rgba(229,50,45,0.45)]'
                    : 'text-subtle hover:text-text'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block text-xs font-medium text-subtle mb-1.5">Preferred time</span>
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-graphite border border-[var(--color-line)] p-1">
            {[
              { key: 'morning', label: 'Morning' },
              { key: 'afternoon', label: 'Afternoon' },
              { key: 'evening', label: 'Evening' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setValue('preferred_time', t.key)}
                className={`py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                  preferredTime === t.key
                    ? 'bg-white/15 text-text font-semibold'
                    : 'text-subtle hover:text-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={`enq-pickup-${inModal ? 'm' : 'p'}`} className="block text-xs font-medium text-subtle mb-1.5">
            Pick-up area in Pune (optional)
          </label>
          <input
            id={`enq-pickup-${inModal ? 'm' : 'p'}`}
            type="text"
            placeholder="Kothrud, Baner, Aundh..."
            className="dark-input"
            {...register('pickup_location')}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor={`enq-notes-${inModal ? 'm' : 'p'}`} className="text-xs font-medium text-subtle">
            Message (optional)
          </label>
          <span className="text-[11px] text-faint">{notesVal.length}/300</span>
        </div>
        <textarea
          id={`enq-notes-${inModal ? 'm' : 'p'}`}
          rows={2}
          maxLength={300}
          placeholder="Tell us if you're nervous about traffic, slopes, or need a specific slot..."
          className="dark-input resize-none"
          {...register('notes')}
        />
        {errors.notes && <p className="mt-1.5 text-xs text-error">{errors.notes.message}</p>}
      </div>

      <div className="space-y-2.5 pt-1">
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-[#E5322D] cursor-pointer"
            checked={Boolean(wantsTrial)}
            onChange={(e) => setValue('wants_trial', e.target.checked)}
          />
          <span className="text-xs font-medium text-text">
            I&apos;d like a trial lesson before enrolling
          </span>
        </label>

        <div>
          <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded accent-[#E5322D] cursor-pointer"
              {...register('consent')}
            />
            <span className="text-xs text-subtle">
              I agree to be contacted by FirstGear about my enquiry. *
            </span>
          </label>
          {errors.consent && <p className="mt-1 text-xs text-error">{errors.consent.message}</p>}
        </div>
      </div>

      <button type="submit" disabled={submitting} className="btn-red w-full justify-center mt-2">
        {submitting ? 'Sending enquiry...' : 'Send enquiry'}
      </button>
    </form>
  );
}

export default function PublicEnquiryForm({ courses = [] }) {
  return (
    <section
      id="enquire"
      className="relative py-24 md:py-32 scroll-mt-24 border-t border-[var(--color-line)] overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 glow-soft" />
      <div className="relative max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="label">ENQUIRE</p>
            <h2 className="headline text-4xl sm:text-5xl mt-3">
              Not sure which course? Ask us.
            </h2>
          </div>

          <p className="text-sm sm:text-base text-subtle leading-relaxed">
            Send a quick enquiry without creating an account. Our Pune office helps you pick the
            right schedule, vehicle type, and RTO timeline.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-text">
            {[
              "We'll call you back",
              'Free advice on the right course',
              'Trial lesson for nervous beginners',
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-crimson/15 border border-crimson/40 text-crimson">
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="text-subtle">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 dark-card p-6 sm:p-8">
          <EnquiryFormBody courses={courses} />
        </div>
      </div>
    </section>
  );
}
