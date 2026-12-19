import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { fineSchema } from '../../services/validators';
import { toPaise } from '../../services/format';
import Input from './Input';
import Select from './Select';
import Button from './Button';

export default function FineForm({
  vehicles = [],
  lessons = [],
  instructorById = {},
  learnerById = {},
  onSubmit,
  onCancel,
  loading = false,
}) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(fineSchema),
    defaultValues: {
      vehicle_id: vehicles[0]?.id || '',
      fine_date: new Date().toISOString().slice(0, 10),
      fine_time: '16:20',
      offence: '',
      amount_rupees: 1000,
      challan_no: '',
    },
  });

  const vehId = watch('vehicle_id');
  const fDate = watch('fine_date');
  const fTime = watch('fine_time');

  const matchedLesson = useMemo(() => {
    return lessons.find(
      (l) =>
        Number(l.vehicle_id) === Number(vehId) &&
        l.lesson_date === fDate &&
        l.status !== 'cancelled' &&
        fTime >= l.start_time &&
        fTime <= l.end_time
    );
  }, [lessons, vehId, fDate, fTime]);

  const submitForm = (vals) => {
    onSubmit({
      vehicle_id: Number(vals.vehicle_id),
      fine_date: vals.fine_date,
      fine_time: vals.fine_time,
      offence: vals.offence,
      amount: toPaise(vals.amount_rupees),
      challan_no: vals.challan_no,
      lesson_id: matchedLesson?.id || null,
      instructor_id: matchedLesson?.instructor_id || null,
      learner_id: matchedLesson?.learner_id || null,
    });
  };

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Select
          label="Vehicle"
          required
          error={errors.vehicle_id?.message}
          options={vehicles.map((v) => ({ value: v.id, label: v.vehicle_number }))}
          {...register('vehicle_id')}
        />
        <Input label="Fine Date" type="date" required error={errors.fine_date?.message} {...register('fine_date')} />
        <Input label="Fine Time" type="time" required error={errors.fine_time?.message} {...register('fine_time')} />
      </div>

      <div className={`rounded-md border-2 border-ink p-3 text-xs font-bold ${matchedLesson ? 'bg-warn/30' : 'bg-muted'}`}>
        {matchedLesson ? (
          <span>
            Matched active lesson: <strong>{instructorById[Number(matchedLesson.instructor_id)]?.name}</strong> with{' '}
            <strong>{learnerById[Number(matchedLesson.learner_id)]?.name}</strong> ({matchedLesson.start_time}–{matchedLesson.end_time})
          </span>
        ) : (
          <span>No matching lesson found at this vehicle/time (will record as general fleet fine).</span>
        )}
      </div>

      <Input label="Offence" placeholder="e.g. Signal jump / Overspeeding" required error={errors.offence?.message} {...register('offence')} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Challan Number" placeholder="MH12EC2026..." required error={errors.challan_no?.message} {...register('challan_no')} />
        <Input label="Fine Amount (₹)" type="number" required error={errors.amount_rupees?.message} {...register('amount_rupees')} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary" loading={loading}>
          Record Traffic Fine
        </Button>
      </div>
    </form>
  );
}
