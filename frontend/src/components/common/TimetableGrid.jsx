import { useState, useMemo } from 'react';
import { addDays, format, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { timeToMinutes, minutesToTime, isWithinShift, addMinutesToTime } from '../../services/scheduling';
import { formatTime, formatDate } from '../../services/format';
import { DEFAULT_SETTINGS, STATUS_COLOR, BADGE_CLASSES } from '../../services/constants';
import Button from './Button';

const START_MIN = 6 * 60;  // 06:00
const END_MIN = 20 * 60;   // 20:00
const STEP_MIN = 15;       // 15-min rows
const ROW_HEIGHT = 20;     // px per 15-min slot

export default function TimetableGrid({
  date,
  onDateChange,
  lessons = [],
  instructors = [],
  learnerById = {},
  vehicleById = {},
  settings = DEFAULT_SETTINGS,
  onMoveLesson,
  onSelectLesson,
  canDrag = false,
}) {
  const [viewMode, setViewMode] = useState('day'); // 'day' | 'week'
  const [draggingId, setDraggingId] = useState(null);

  const approvedInstructors = useMemo(
    () => instructors.filter((i) => !i.approval_status || i.approval_status === 'approved'),
    [instructors]
  );

  const timeRows = useMemo(() => {
    const rows = [];
    for (let m = START_MIN; m < END_MIN; m += STEP_MIN) {
      rows.push(minutesToTime(m));
    }
    return rows;
  }, []);

  const dayLessons = useMemo(
    () => lessons.filter((l) => l.lesson_date === date && l.status !== 'cancelled'),
    [lessons, date]
  );

  const weekDays = useMemo(() => {
    const base = parseISO(date);
    return Array.from({ length: 7 }).map((_, idx) => format(addDays(base, idx), 'yyyy-MM-dd'));
  }, [date]);

  const handleDropOnCell = (instructorId, rowTime) => {
    if (!canDrag || !draggingId) return;
    const lesson = lessons.find((l) => Number(l.id) === Number(draggingId));
    setDraggingId(null);
    if (!lesson) return;
    const duration = Math.max(30, timeToMinutes(lesson.end_time) - timeToMinutes(lesson.start_time));
    const endTime = addMinutesToTime(rowTime, duration);
    onMoveLesson?.(lesson, {
      lesson_date: date,
      start_time: rowTime,
      end_time: endTime,
      instructor_id: instructorId,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-label="Previous day"
            onClick={() => onDateChange(format(addDays(parseISO(date), -1), 'yyyy-MM-dd'))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <input
            type="date"
            value={date}
            onChange={(e) => onDateChange(e.target.value)}
            aria-label="Timetable date"
            className="nb-input w-auto py-1.5 text-sm font-mono"
          />
          <Button
            size="sm"
            variant="secondary"
            aria-label="Next day"
            onClick={() => onDateChange(format(addDays(parseISO(date), 1), 'yyyy-MM-dd'))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={viewMode === 'day' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('day')}
          >
            Day Grid (15 min)
          </Button>
          <Button
            size="sm"
            variant={viewMode === 'week' ? 'primary' : 'secondary'}
            onClick={() => setViewMode('week')}
          >
            Week Overview
          </Button>
        </div>
      </div>

      {viewMode === 'day' ? (
        <div className="overflow-x-auto rounded-md border-[3px] border-ink bg-card shadow-[4px_4px_0_0_#000]">
          <div className="min-w-[920px]">
            {/* Header row */}
            <div
              className="grid border-b-[3px] border-ink bg-muted sticky top-0 z-10"
              style={{
                gridTemplateColumns: `80px repeat(${approvedInstructors.length}, minmax(115px, 1fr))`,
              }}
            >
              <div className="p-2.5 text-xs font-extrabold uppercase border-r-2 border-ink">
                Time
              </div>
              {approvedInstructors.map((inst) => (
                <div key={inst.id} className="p-2.5 border-r border-ink/20 last:border-r-0">
                  <p className="text-xs font-extrabold truncate">{inst.name}</p>
                  <p className="text-[10px] font-bold uppercase text-ink/60">
                    {inst.shift} {inst.on_leave_today ? '· LEAVE' : ''}
                  </p>
                </div>
              ))}
            </div>

            {/* Body grid */}
            <div
              className="grid relative"
              style={{
                gridTemplateColumns: `80px repeat(${approvedInstructors.length}, minmax(115px, 1fr))`,
              }}
            >
              {/* Time labels column */}
              <div className="border-r-2 border-ink bg-paper">
                {timeRows.map((t) => (
                  <div
                    key={t}
                    style={{ height: `${ROW_HEIGHT}px` }}
                    className={`px-2 text-[10px] font-mono flex items-center ${
                      t.endsWith(':00') ? 'font-bold border-t border-ink/30' : 'text-ink/40'
                    }`}
                  >
                    {t.endsWith(':00') ? formatTime(t) : ''}
                  </div>
                ))}
              </div>

              {/* Instructor columns */}
              {approvedInstructors.map((inst) => {
                const colLessons = dayLessons.filter(
                  (l) => Number(l.instructor_id) === Number(inst.id)
                );
                return (
                  <div key={inst.id} className="relative border-r border-ink/20 last:border-r-0">
                    {timeRows.map((t) => {
                      const inShift =
                        !inst.on_leave_today &&
                        isWithinShift(t, addMinutesToTime(t, 15), inst.shift, settings);
                      return (
                        <div
                          key={t}
                          style={{ height: `${ROW_HEIGHT}px` }}
                          onDragOver={canDrag && inShift ? (e) => e.preventDefault() : undefined}
                          onDrop={canDrag && inShift ? () => handleDropOnCell(inst.id, t) : undefined}
                          className={`${
                            t.endsWith(':00') ? 'border-t border-ink/25' : 'border-t border-ink/5'
                          } ${!inShift ? 'bg-muted/80' : 'hover:bg-primary/15'}`}
                        />
                      );
                    })}

                    {/* Lesson blocks */}
                    {colLessons.map((lesson) => {
                      const topMins = timeToMinutes(lesson.start_time) - START_MIN;
                      const durMins = Math.max(
                        30,
                        timeToMinutes(lesson.end_time) - timeToMinutes(lesson.start_time)
                      );
                      const topPx = (topMins / STEP_MIN) * ROW_HEIGHT;
                      const heightPx = (durMins / STEP_MIN) * ROW_HEIGHT;
                      const colorToken =
                        lesson.lesson_type === 'trial'
                          ? 'lilac'
                          : STATUS_COLOR[lesson.status] || 'info';
                      const badgeCls = BADGE_CLASSES[colorToken] || BADGE_CLASSES.info;
                      const learner = learnerById[Number(lesson.learner_id)];
                      const vehicle = vehicleById[Number(lesson.vehicle_id)];

                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          draggable={canDrag && lesson.status === 'scheduled'}
                          onDragStart={() => setDraggingId(lesson.id)}
                          onClick={() => onSelectLesson?.(lesson)}
                          style={{ top: `${topPx}px`, height: `${heightPx - 2}px` }}
                          className={`absolute left-1 right-1 rounded border-2 border-ink px-1.5 py-0.5 text-left shadow-[2px_2px_0_0_#000] overflow-hidden cursor-pointer ${badgeCls}`}
                        >
                          <p className="text-[11px] font-extrabold truncate leading-tight">
                            {learner?.name || `Learner #${lesson.learner_id}`}
                          </p>
                          <p className="font-mono text-[10px] truncate opacity-90">
                            {vehicle?.vehicle_number || ''} · {lesson.start_time}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((d) => {
            const list = lessons
              .filter((l) => l.lesson_date === d && l.status !== 'cancelled')
              .sort((a, b) => a.start_time.localeCompare(b.start_time));
            return (
              <div key={d} className="rounded-md border-[3px] border-ink bg-card p-3 shadow-[3px_3px_0_0_#000]">
                <p className="font-display text-xs font-extrabold border-b-2 border-ink pb-1.5 mb-2">
                  {formatDate(d)}
                </p>
                {list.length === 0 ? (
                  <p className="text-xs text-ink/50 py-3">No lessons</p>
                ) : (
                  <div className="space-y-2">
                    {list.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => onSelectLesson?.(l)}
                        className="w-full text-left rounded border-2 border-ink bg-paper p-2 hover:bg-primary/20 cursor-pointer"
                      >
                        <p className="font-mono text-[11px] font-bold">{formatTime(l.start_time)}</p>
                        <p className="text-xs font-extrabold truncate">
                          {learnerById[Number(l.learner_id)]?.name || `#${l.learner_id}`}
                        </p>
                        <p className="text-[10px] text-ink/70 truncate">
                          {vehicleById[Number(l.vehicle_id)]?.vehicle_number}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
