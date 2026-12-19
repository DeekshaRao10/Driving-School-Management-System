import { useState } from 'react';
import { addMinutesToTime } from '../../services/scheduling';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';
import Button from './Button';

export default function LessonForm({
  learners = [],
  instructors = [],
  vehicles = [],
  courses = [],
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}) {
  const approvedInstructors = instructors.filter(
    (i) => !i.approval_status || i.approval_status === 'approved'
  );
  const availableVehicles = vehicles.filter((v) => v.status === 'available');

  const [form, setForm] = useState({
    learner_id: initialData?.learner_id || learners[0]?.id || '',
    instructor_id: initialData?.instructor_id || approvedInstructors[0]?.id || '',
    vehicle_id: initialData?.vehicle_id || availableVehicles[0]?.id || '',
    lesson_date: initialData?.lesson_date || new Date().toISOString().slice(0, 10),
    start_time: initialData?.start_time || '07:00',
    lesson_type: initialData?.lesson_type || 'regular',
    pickup_address: initialData?.pickup_address || '',
    notes: initialData?.notes || '',
  });

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const selectedLearner = learners.find((l) => Number(l.id) === Number(form.learner_id));
  const selectedCourse = courses.find((c) => Number(c.id) === Number(selectedLearner?.course_id));
  const duration = Number(selectedCourse?.lesson_duration) || 45;
  const endTime = addMinutesToTime(form.start_time, duration);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({
          ...form,
          learner_id: Number(form.learner_id),
          instructor_id: Number(form.instructor_id),
          vehicle_id: Number(form.vehicle_id),
          end_time: endTime,
          duration_minutes: duration,
        });
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Learner"
          required
          value={form.learner_id}
          onChange={(e) => {
            const lid = Number(e.target.value);
            const lrn = learners.find((l) => Number(l.id) === lid);
            setForm((p) => ({
              ...p,
              learner_id: lid,
              pickup_address: lrn?.pickup_address || lrn?.address || p.pickup_address,
            }));
          }}
          options={learners.map((l) => ({ value: l.id, label: `${l.name} (${l.phone})` }))}
        />
        <Select
          label="Lesson Type"
          value={form.lesson_type}
          onChange={(e) => set('lesson_type', e.target.value)}
          options={[
            { value: 'regular', label: 'Regular Course Lesson' },
            { value: 'trial', label: 'Trial Lesson' },
            { value: 'extra', label: 'Extra Lesson' },
            { value: 'refresher', label: 'Refresher (60 min)' },
            { value: 'test_day', label: 'RTO Test-Day Session' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Instructor (Approved)"
          required
          value={form.instructor_id}
          onChange={(e) => set('instructor_id', e.target.value)}
          options={approvedInstructors.map((i) => ({
            value: i.id,
            label: `${i.name} (${i.shift}${i.on_leave_today ? ' - LEAVE' : ''})`,
          }))}
        />
        <Select
          label="Vehicle"
          required
          value={form.vehicle_id}
          onChange={(e) => set('vehicle_id', e.target.value)}
          options={availableVehicles.map((v) => ({
            value: v.id,
            label: `${v.vehicle_number} — ${v.model} (${v.vehicle_type})`,
          }))}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Date"
          type="date"
          required
          value={form.lesson_date}
          onChange={(e) => set('lesson_date', e.target.value)}
        />
        <Input
          label="Start Time"
          type="time"
          required
          value={form.start_time}
          onChange={(e) => set('start_time', e.target.value)}
        />
        <Input label="End Time (auto)" value={endTime} readOnly className="bg-muted font-mono" />
      </div>

      <Input
        label="Pickup Address"
        value={form.pickup_address}
        onChange={(e) => set('pickup_address', e.target.value)}
        placeholder="e.g. Kothrud Stand, Pune"
      />
      <Textarea label="Notes" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary" loading={loading}>
          {initialData?.id ? 'Update Lesson' : 'Book Lesson'}
        </Button>
      </div>
    </form>
  );
}
