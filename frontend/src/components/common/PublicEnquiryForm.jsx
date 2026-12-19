import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, CheckCircle2, Info, ArrowUp, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { publicApi, getApiErrorMessage } from '../../services/api';
import { SCHOOL_INFO } from '../../services/constants';
import { publicEnquirySchema } from '../../services/validators';
import spotEnquiry from '../../assets/spot-enquiry.svg';

function buildEnquiryMailto(details) {
  const subject = `FirstGear Enquiry: ${details.name} (${details.course_interest || 'Driving Course'})`;
  const lines = [
    `Name: ${details.name}`,
    `Phone: ${details.phone}`,
    details.email ? `Email: ${details.email}` : '',
    details.course_interest ? `Course Interest: ${details.course_interest}` : '',
    details.message ? `Message: ${details.message}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  return `mailto:${SCHOOL_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
}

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
    if (vals.company_website?.trim()) {
      setResultState({ type: 'success', name: vals.name, phone: vals.phone });
      return;
    }

    setSubmitting(true);
    try {
      const selectedCourse = courses.find((c) => Number(c.id) === Number(vals.course_id));
      const courseInterest = selectedCourse?.name || vals.vehicle_interest || 'car';
      const detailParts = [
        vals.notes?.trim(),
        vals.wants_trial ? 'Trial lesson requested' : '',
        vals.has_learner_licence ? 'Has Learner Licence' : '',
        vals.preferred_time ? `Preferred: ${vals.preferred_time}` : '',
        vals.pickup_location?.trim() ? `Area: ${vals.pickup_location.trim()}` : '',
      ].filter(Boolean);

      const payload = {
        name: vals.name,
        phone: vals.phone,
        ...(vals.email ? { email: vals.email } : {}),
        course_interest: courseInterest,
        ...(detailParts.length > 0 ? { message: detailParts.join(' · ') } : {}),
      };

      await publicApi.createEnquiry(payload);
      setResultState({ type: 'success', ...payload });
    } catch (err) {
      if (err?.response?.status === 409) {
        setResultState({
          type: 'duplicate',
          name: vals.name,
          phone: vals.phone,
          email: vals.email,
          course_interest: vals.vehicle_interest,
          message: vals.notes,
        });
      } else {
        toast.error(getApiErrorMessage(err, 'Could not submit enquiry. Please try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (resultState?.type === 'success') {
    const mailtoHref = buildEnquiryMailto(resultState);
    return (
      <div className="py-6 text-center space-y-5">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 border border-accent/30 text-accent">
          <CheckCircle2 className="h-7 w-7" strokeWidth={1.75} />
        </span>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-extrabold text-ink">
            Thanks, {resultState.name}!
          </h3>
          <p className="text-sm font-medium text-ink/65 max-w-sm mx-auto">
            Your query has been logged for{' '}
            <span className="font-bold text-primary">{SCHOOL_INFO.email}</span> — our team will call
            you on <span className="font-mono font-bold text-ink">{resultState.phone}</span> soon.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <a href={mailtoHref} className="ed-btn-primary py-2.5 px-5 text-xs">
            <Mail className="h-3.5 w-3.5" /> Send via Email
          </a>
          <Link to="/signup" className="ed-btn-secondary py-2.5 px-5 text-xs">
            Create an account
          </Link>
          {inModal ? (
            <button type="button" onClick={onDone} className="ed-btn-secondary py-2.5 px-5 text-xs">
              Close
            </button>
          ) : (
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="ed-btn-secondary py-2.5 px-5 text-xs"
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
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-blush border border-primary/30 text-primary">
          <Info className="h-7 w-7" strokeWidth={1.75} />
        </span>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-extrabold text-ink">
            We already have your enquiry.
          </h3>
          <p className="text-sm font-medium text-ink/65 max-w-sm mx-auto">
            We&apos;ll call you soon on{' '}
            <span className="font-mono font-bold text-ink">{resultState.phone}</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/signup" className="ed-btn-primary py-2.5 px-5 text-xs">
            Create an account
          </Link>
          <button
            type="button"
            onClick={() => setResultState(null)}
            className="ed-btn-secondary py-2.5 px-5 text-xs"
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
          <label
            htmlFor={`enq-name-${inModal ? 'm' : 'p'}`}
            className="block text-xs font-bold text-ink/80 mb-1.5"
          >
            Full name *
          </label>
          <input
            id={`enq-name-${inModal ? 'm' : 'p'}`}
            type="text"
            placeholder="Aarav Kulkarni"
            className="nb-input"
            {...register('name')}
          />
          {errors.name && <p className="mt-1.5 text-xs font-semibold text-danger">{errors.name.message}</p>}
        </div>

        <div>
          <label
            htmlFor={`enq-phone-${inModal ? 'm' : 'p'}`}
            className="block text-xs font-bold text-ink/80 mb-1.5"
          >
            Phone *
          </label>
          <input
            id={`enq-phone-${inModal ? 'm' : 'p'}`}
            type="tel"
            inputMode="numeric"
            placeholder="9823012345"
            className="nb-input font-mono"
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs font-semibold text-danger">{errors.phone.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`enq-email-${inModal ? 'm' : 'p'}`}
            className="block text-xs font-bold text-ink/80 mb-1.5"
          >
            Email (optional)
          </label>
          <input
            id={`enq-email-${inModal ? 'm' : 'p'}`}
            type="email"
            placeholder="you@example.com"
            className="nb-input"
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs font-semibold text-danger">{errors.email.message}</p>
          )}
        </div>

        <div>
          <span className="block text-xs font-bold text-ink/80 mb-1.5">I want to learn *</span>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-paper border border-ink/15 p-1">
            {[
              { key: 'scooter', label: 'Scooter' },
              { key: 'car', label: 'Car' },
            ].map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setValue('vehicle_interest', opt.key, { shouldValidate: true })}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  vehicleInterest === opt.key
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-ink/65 hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.vehicle_interest && (
            <p className="mt-1.5 text-xs font-semibold text-danger">
              {errors.vehicle_interest.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor={`enq-course-${inModal ? 'm' : 'p'}`}
            className="block text-xs font-bold text-ink/80 mb-1.5"
          >
            Course
          </label>
          <select
            id={`enq-course-${inModal ? 'm' : 'p'}`}
            className="nb-input"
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
          <span className="block text-xs font-bold text-ink/80 mb-1.5">
            Have a learner&apos;s licence? *
          </span>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-paper border border-ink/15 p-1">
            {[
              { val: true, label: 'Yes' },
              { val: false, label: 'No' },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                type="button"
                onClick={() => setValue('has_learner_licence', opt.val, { shouldValidate: true })}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  hasLl === opt.val
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-ink/65 hover:text-ink'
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
          <span className="block text-xs font-bold text-ink/80 mb-1.5">Preferred time</span>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-paper border border-ink/15 p-1">
            {[
              { key: 'morning', label: 'Morning' },
              { key: 'afternoon', label: 'Afternoon' },
              { key: 'evening', label: 'Evening' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setValue('preferred_time', t.key)}
                className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  preferredTime === t.key
                    ? 'bg-card border border-ink/15 text-ink shadow-xs'
                    : 'text-ink/60 hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor={`enq-pickup-${inModal ? 'm' : 'p'}`}
            className="block text-xs font-bold text-ink/80 mb-1.5"
          >
            Pick-up area in Pune (optional)
          </label>
          <input
            id={`enq-pickup-${inModal ? 'm' : 'p'}`}
            type="text"
            placeholder="Kothrud, Baner, Aundh..."
            className="nb-input"
            {...register('pickup_location')}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor={`enq-notes-${inModal ? 'm' : 'p'}`}
            className="text-xs font-bold text-ink/80"
          >
            Message (optional)
          </label>
          <span className="font-mono text-[11px] font-bold text-ink/45">
            {notesVal.length}/300
          </span>
        </div>
        <textarea
          id={`enq-notes-${inModal ? 'm' : 'p'}`}
          rows={2}
          maxLength={300}
          placeholder="Tell us if you're nervous about traffic, slopes, or need a specific slot..."
          className="nb-input resize-none"
          {...register('notes')}
        />
        {errors.notes && (
          <p className="mt-1.5 text-xs font-semibold text-danger">{errors.notes.message}</p>
        )}
      </div>

      <div className="space-y-2.5 pt-1">
        <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-[#A52A2A] cursor-pointer"
            checked={Boolean(wantsTrial)}
            onChange={(e) => setValue('wants_trial', e.target.checked)}
          />
          <span className="text-xs font-bold text-ink">
            I&apos;d like a trial lesson before enrolling
          </span>
        </label>

        <div>
          <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded accent-[#A52A2A] cursor-pointer"
              {...register('consent')}
            />
            <span className="text-xs font-medium text-ink/70">
              I agree to be contacted by FirstGear about my enquiry. *
            </span>
          </label>
          {errors.consent && (
            <p className="mt-1 text-xs font-semibold text-danger">{errors.consent.message}</p>
          )}
        </div>
      </div>

      <button type="submit" disabled={submitting} className="ed-btn-primary w-full justify-center mt-2">
        {submitting ? 'Sending enquiry...' : 'Send enquiry'}
      </button>
    </form>
  );
}

export default function PublicEnquiryForm({ courses = [] }) {
  return (
    <section
      id="enquire"
      className="py-20 md:py-28 scroll-mt-24 bg-card/65 border-t border-ink/10"
    >
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-ink/15 bg-card p-2 shadow-xs fg-float">
            <img src={spotEnquiry} alt="" className="h-full w-full object-contain" />
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">ENQUIRE</p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mt-2">
              Not sure which course? Ask us.
            </h2>
          </div>

          <p className="text-sm sm:text-base font-medium text-ink/65 leading-relaxed">
            Send a quick enquiry without creating an account. Our Pune office helps you pick the
            right schedule, vehicle type, and RTO timeline.
          </p>

          <ul className="space-y-3 pt-1 text-sm font-semibold text-ink/80">
            {[
              "We'll call you back",
              'Free advice on the right course',
              'Trial lesson for nervous beginners',
            ].map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blush border border-primary/30 text-primary">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <a
              href={`mailto:${SCHOOL_INFO.email}?subject=${encodeURIComponent('FirstGear Driving School Query')}`}
              className="inline-flex items-center gap-2 text-xs font-bold text-primary hover:underline"
            >
              <Mail className="h-4 w-4 shrink-0" />
              Direct email: {SCHOOL_INFO.email}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-ink/15 bg-card p-6 sm:p-8 shadow-[0_16px_44px_-14px_rgba(28,25,23,0.12)]">
          <EnquiryFormBody courses={courses} />
        </div>
      </div>
    </section>
  );
}
