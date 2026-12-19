import { useState } from 'react';
import { formatDate, formatTime } from '../../services/format';
import Select from './Select';
import Button from './Button';

export default function ReassignLessons({
  affectedLessons = [],
  mode = 'vehicle', // 'vehicle' | 'instructor'
  vehicles = [],
  instructors = [],
  learnerById = {},
  onConfirm,
  onCancel,
  loading = false,
}) {
  const freeVehicles = vehicles.filter((v) => v.status === 'available');
  const freeInstructors = instructors.filter(
    (i) => i.approval_status === 'approved' && i.status === 'available' && !i.on_leave_today
  );

  const [picks, setPicks] = useState(() => {
    const map = {};
    affectedLessons.forEach((l) => {
      map[l.id] = {
        new_vehicle_id:
          mode === 'vehicle'
            ? freeVehicles.find((v) => v.vehicle_type === (vehicles.find((x) => x.id === l.vehicle_id)?.vehicle_type || 'car'))?.id || freeVehicles[0]?.id || ''
            : l.vehicle_id,
        new_instructor_id:
          mode === 'instructor'
            ? freeInstructors[0]?.id || ''
            : l.instructor_id,
      };
    });
    return map;
  });

  if (!affectedLessons.length) {
    return (
      <div className="space-y-4">
        <p className="text-sm font-bold text-ink/70">No scheduled lessons need reassignment.</p>
        {onCancel && <Button variant="secondary" onClick={onCancel}>Close</Button>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-ink/80">
        {affectedLessons.length} scheduled lesson(s) affected. Assign a replacement below:
      </p>
      <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1">
        {affectedLessons.map((lesson) => {
          const learner = learnerById[Number(lesson.learner_id)];
          const currentPick = picks[lesson.id] || {};
          return (
            <div key={lesson.id} className="rounded-md border-[2.5px] border-ink bg-paper p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-sm">{learner?.name || `Learner #${lesson.learner_id}`}</p>
                <span className="font-mono text-xs font-bold">
                  {formatDate(lesson.lesson_date)} · {formatTime(lesson.start_time)}
                </span>
              </div>
              {mode === 'vehicle' ? (
                <Select
                  label="Replacement Vehicle"
                  value={currentPick.new_vehicle_id || ''}
                  onChange={(e) =>
                    setPicks((p) => ({
                      ...p,
                      [lesson.id]: { ...p[lesson.id], new_vehicle_id: Number(e.target.value) },
                    }))
                  }
                  options={freeVehicles.map((v) => ({
                    value: v.id,
                    label: `${v.vehicle_number} — ${v.model} (${v.vehicle_type})`,
                  }))}
                />
              ) : (
                <Select
                  label="Replacement Instructor"
                  value={currentPick.new_instructor_id || ''}
                  onChange={(e) =>
                    setPicks((p) => ({
                      ...p,
                      [lesson.id]: { ...p[lesson.id], new_instructor_id: Number(e.target.value) },
                    }))
                  }
                  options={freeInstructors.map((i) => ({
                    value: i.id,
                    label: `${i.name} (${i.shift})`,
                  }))}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button
          variant="primary"
          loading={loading}
          onClick={() =>
            onConfirm(
              affectedLessons.map((l) => ({
                lesson_id: l.id,
                ...picks[l.id],
              }))
            )
          }
        >
          Reassign & Notify Learners
        </Button>
      </div>
    </div>
  );
}
