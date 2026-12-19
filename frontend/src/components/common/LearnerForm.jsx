import { useState } from 'react';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';
import Button from './Button';

export default function LearnerForm({ initialData, courses = [], onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    address: initialData?.address || '',
    course_id: initialData?.course_id || courses[0]?.id || 2,
    preferred_time: initialData?.preferred_time || '07:00',
    pickup_required: initialData?.pickup_required ?? true,
    pickup_address: initialData?.pickup_address || initialData?.address || '',
    prefers_woman_instructor: Boolean(initialData?.prefers_woman_instructor),
    status: initialData?.status || 'active',
  });

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ ...form, course_id: Number(form.course_id) });
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Full Name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
        <Input label="Phone" value={form.phone} onChange={(e) => set('phone', e.target.value)} required />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        <Select
          label="Course"
          value={form.course_id}
          onChange={(e) => set('course_id', e.target.value)}
          options={courses.map((c) => ({ value: c.id, label: c.name }))}
        />
      </div>
      <Textarea label="Address" rows={2} value={form.address} onChange={(e) => set('address', e.target.value)} required />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input label="Preferred Time" type="time" value={form.preferred_time} onChange={(e) => set('preferred_time', e.target.value)} />
        <Select
          label="Status"
          value={form.status}
          onChange={(e) => set('status', e.target.value)}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' },
            { value: 'inactive', label: 'Inactive' },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
          <input
            type="checkbox"
            checked={form.pickup_required}
            onChange={(e) => set('pickup_required', e.target.checked)}
            className="h-4 w-4 accent-ink"
          />
          Pickup Required
        </label>
        <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
          <input
            type="checkbox"
            checked={form.prefers_woman_instructor}
            onChange={(e) => set('prefers_woman_instructor', e.target.checked)}
            className="h-4 w-4 accent-ink"
          />
          Prefer Woman Instructor
        </label>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary" loading={loading}>Save Learner</Button>
      </div>
    </form>
  );
}
