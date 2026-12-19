import { useState } from 'react';
import { CalendarPlus, AlertCircle } from 'lucide-react';
import { lessonsApi } from '../../services/api';
import { formatTime, formatINR, todayISO } from '../../services/format';
import { getLessonCountdown, getExtraLessonPrice } from '../../services/rules';
import { DEFAULT_SETTINGS } from '../../services/constants';
import useFetch from '../../hooks/useFetch';
import Input from './Input';
import Select from './Select';
import Button from './Button';
import Badge from './Badge';

export default function SlotPicker({
  learner,
  learners = [],
  courses = [],
  learnerLessons = [],
  settings = DEFAULT_SETTINGS,
  isAdmin = false,
  onConfirm,
  loading = false,
}) {
  const [selectedLearnerId, setSelectedLearnerId] = useState(learner?.id || '');
  const activeLearner = isAdmin
    ? learners.find((l) => Number(l.id) === Number(selectedLearnerId)) || learners[0]
    : learner;
  const activeCourse =
    courses.find((c) => Number(c.id) === Number(activeLearner?.course_id)) || courses[1] || courses[0];

  const today = todayISO();
  const [date, setDate] = useState(today);
  const [preferWomanPick, setPreferWomanPick] = useState(null);
  const preferWoman = preferWomanPick ?? Boolean(activeLearner?.prefers_woman_instructor);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [chosenInstId, setChosenInstId] = useState('');
  const [chosenVehId, setChosenVehId] = useState('');

  const { data: availData, loading: loadingSlots } = useFetch(
    () =>
      lessonsApi.availability({
        date,
        course_id: activeCourse?.id || 2,
        prefer_gender: preferWoman ? 'female' : '',
      }),
    [date, activeCourse?.id, preferWoman],
    { enabled: Boolean(date && activeCourse?.id) }
  );

  const slots = availData?.items || [];

  const countdown = getLessonCountdown(
    activeCourse,
    learnerLessons.filter((l) => Number(l.learner_id) === Number(activeLearner?.id))
  );
  const extraPrice = getExtraLessonPrice(activeCourse, settings);

  const pickSlot = (slot) => {
    setSelectedSlot(slot);
    setChosenInstId(slot.instructors[0]?.id || '');
    setChosenVehId(slot.vehicles[0]?.id || '');
  };

  return (
    <div className="space-y-5">
      {countdown.isCourseUsedUp && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-warn/40 bg-warn/15 p-3.5 text-sm font-semibold">
          <AlertCircle className="h-5 w-5 shrink-0 text-warn" />
          <span>
            Course lessons used up ({countdown.used}/{countdown.total}). This booking will be billed as an Extra Lesson ({formatINR(extraPrice)} + GST).
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        {isAdmin && (
          <Select
            label="Learner"
            value={activeLearner?.id || ''}
            onChange={(e) => {
              setSelectedLearnerId(Number(e.target.value));
              setSelectedSlot(null);
            }}
            options={learners.map((l) => ({ value: l.id, label: `${l.name} (${l.phone})` }))}
          />
        )}
        <Input
          label="Choose Date"
          type="date"
          min={today}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setSelectedSlot(null);
          }}
        />
        <label className="flex items-center gap-2.5 min-h-[44px] px-4 rounded-xl border border-ink/15 bg-white cursor-pointer select-none">
          <input
            type="checkbox"
            checked={preferWoman}
            onChange={(e) => {
              setPreferWomanPick(e.target.checked);
              setSelectedSlot(null);
            }}
            className="h-4 w-4 accent-primary"
          />
          <span className="text-sm font-semibold">Prefer Woman Instructor</span>
        </label>
      </div>

      {loadingSlots || !activeCourse ? (
        <p className="text-sm font-semibold text-ink/55 py-4">Checking live instructor & vehicle availability...</p>
      ) : slots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink/20 p-6 text-center text-sm font-semibold text-ink/60">
          No clash-free slots found for {date}. Try another date or turn off the filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {slots.map((slot) => {
            const active = selectedSlot?.start_time === slot.start_time;
            return (
              <button
                key={slot.start_time}
                type="button"
                onClick={() => pickSlot(slot)}
                className={`rounded-2xl border p-3 text-center transition-all cursor-pointer min-h-[60px] ${
                  active
                    ? 'bg-primary border-primary text-white shadow-[0_8px_20px_-6px_rgba(15,118,110,0.35)]'
                    : 'bg-paper border-ink/10 hover:bg-muted/60'
                }`}
              >
                <p className="font-mono text-sm font-extrabold">{formatTime(slot.start_time)}</p>
                <p className={`text-[11px] font-semibold ${active ? 'text-white/80' : 'text-ink/55'}`}>
                  {slot.instructors.length} inst · {slot.vehicles.length} veh
                </p>
              </button>
            );
          })}
        </div>
      )}

      {selectedSlot && (
        <div className="rounded-2xl border border-ink/10 bg-paper p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-base font-extrabold">
              Confirm {formatTime(selectedSlot.start_time)} – {formatTime(selectedSlot.end_time)}
            </h4>
            <Badge color={countdown.isCourseUsedUp ? 'warn' : 'accent'}>
              {countdown.isCourseUsedUp ? `Extra · ${formatINR(extraPrice)}` : `${countdown.remaining} course lessons left`}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Choose Available Instructor"
              value={chosenInstId}
              onChange={(e) => setChosenInstId(Number(e.target.value))}
              options={selectedSlot.instructors.map((i) => ({
                value: i.id,
                label: `${i.name} (${i.gender})`,
              }))}
            />
            <Select
              label="Choose Available Vehicle"
              value={chosenVehId}
              onChange={(e) => setChosenVehId(Number(e.target.value))}
              options={selectedSlot.vehicles.map((v) => ({
                value: v.id,
                label: `${v.vehicle_number} — ${v.model}`,
              }))}
            />
          </div>
          <div className="flex justify-end">
            <Button
              variant="accent"
              loading={loading}
              onClick={() =>
                onConfirm({
                  learner_id: activeLearner?.id,
                  instructor_id: Number(chosenInstId),
                  vehicle_id: Number(chosenVehId),
                  lesson_date: date,
                  start_time: selectedSlot.start_time,
                  end_time: selectedSlot.end_time,
                  lesson_type: countdown.isCourseUsedUp ? 'extra' : 'regular',
                  pickup_address: activeLearner?.pickup_address || activeLearner?.address || '',
                })
              }
            >
              <CalendarPlus className="h-4 w-4" /> Confirm Booking
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
