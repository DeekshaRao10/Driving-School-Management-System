import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PhoneCall, Users, MessageCircle } from 'lucide-react';
import { enquirySchema } from '../../services/validators';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';
import Button from './Button';

const SOURCES = [
  { key: 'call', label: 'Call', icon: PhoneCall },
  { key: 'walk_in', label: 'Walk-in', icon: Users },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
];

export default function EnquiryForm({ courses = [], initialData, onSubmit, onCancel, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: initialData?.name || '',
      phone: initialData?.phone || '',
      email: initialData?.email || '',
      source: initialData?.source || 'call',
      vehicle_interest: initialData?.vehicle_interest || 'car',
      course_id: initialData?.course_id || courses[1]?.id || courses[0]?.id || 2,
      has_learner_licence: Boolean(initialData?.has_learner_licence),
      preferred_time: initialData?.preferred_time || '07:00',
      pickup_location: initialData?.pickup_location || '',
      follow_up_date: initialData?.follow_up_date || new Date().toISOString().slice(0, 10),
      notes: initialData?.notes || '',
    },
  });

  const source = watch('source');
  const hasLl = watch('has_learner_licence');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <span className="block text-sm font-bold mb-1.5">Enquiry Source</span>
        <div className="grid grid-cols-3 gap-2">
          {SOURCES.map((s) => {
            const Icon = s.icon;
            const active = source === s.key;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setValue('source', s.key)}
                className={`flex items-center justify-center gap-1.5 min-h-[44px] rounded-full border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                  active
                    ? 'bg-primary border-primary text-white shadow-[0_6px_14px_-4px_rgba(15,118,110,0.3)]'
                    : 'bg-white border-ink/15 text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Caller / Visitor Name"
          placeholder="e.g. Karan Malhotra"
          required
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Mobile Number"
          placeholder="9823411101"
          required
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label="Vehicle Interest"
          options={[
            { value: 'car', label: 'Car (Dual-Control)' },
            { value: 'scooter', label: 'Scooter / Two-Wheeler' },
          ]}
          {...register('vehicle_interest')}
        />
        <Select
          label="Course"
          options={courses.map((c) => ({ value: c.id, label: c.name }))}
          error={errors.course_id?.message}
          {...register('course_id')}
        />
        <Input label="Preferred Slot" type="time" {...register('preferred_time')} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Pune Pickup Area"
          placeholder="e.g. Kothrud, Baner"
          {...register('pickup_location')}
        />
        <Input label="Follow-up Date" type="date" {...register('follow_up_date')} />
      </div>

      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={hasLl}
          onChange={(e) => setValue('has_learner_licence', e.target.checked)}
          className="h-5 w-5 accent-ink border-2 border-ink"
        />
        <span className="text-sm font-bold">Already has a Learner&apos;s Licence (LL)</span>
      </label>

      <Textarea label="Quick Notes" rows={2} placeholder="Any questions or constraints..." {...register('notes')} />

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" loading={loading}>
          Save Enquiry
        </Button>
      </div>
    </form>
  );
}
