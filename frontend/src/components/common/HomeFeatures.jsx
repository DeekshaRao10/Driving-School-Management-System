import { CalendarClock, ClipboardCheck, ShieldCheck, Car, MapPin, IndianRupee } from 'lucide-react';

export default function HomeFeatures() {
  return (
    <section className="py-24 md:py-32 border-t border-[var(--color-line)]">
      <div className="max-w-6xl mx-auto px-6">
        <div>
          <p className="label">ONE PLATFORM</p>
          <h2 className="headline text-4xl sm:text-5xl mt-3">Built for everyone at the school.</h2>
        </div>

        {/* Bento grid: 2 stacked/wide on left + 1 tall on right */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left column cards (2 large stacked) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Students Card */}
            <div className="dark-card flex-1 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
                  <ClipboardCheck className="h-4 w-4" strokeWidth={1.5} />
                  For students
                </div>
                <h3 className="mt-3 font-[family-name:var(--font-display-home)] text-2xl font-bold text-text">
                  Book slots, practice tests &amp; track every skill.
                </h3>
                <p className="mt-2 text-sm text-subtle leading-relaxed">
                  Self-booking across free time slots, day-before reminders, skill-by-skill
                  feedback, LL mock tests, live licence status, and GST receipts.
                </p>
              </div>

              {/* Minimal dark mock-UI snippet */}
              <div className="rounded-2xl bg-graphite/70 border border-[var(--color-line)] p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text font-semibold">Skill readiness</span>
                  <span className="text-success font-medium">3 mock tests ≥ 80%</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px]">
                  {[
                    { label: 'Hill start', val: '4 / 5' },
                    { label: 'Reverse park', val: '4 / 5' },
                    { label: 'Clutch', val: '5 / 5' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl bg-coal border border-[var(--color-line)] px-3 py-2"
                    >
                      <p className="text-faint">{s.label}</p>
                      <p className="text-text font-semibold mt-0.5">{s.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Instructors Card */}
            <div className="dark-card flex-1 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
                  <Car className="h-4 w-4" strokeWidth={1.5} />
                  For instructors
                </div>
                <h3 className="mt-3 font-[family-name:var(--font-display-home)] text-2xl font-bold text-text">
                  Your day on one clean sheet.
                </h3>
                <p className="mt-2 text-sm text-subtle leading-relaxed">
                  Today&apos;s lessons with pick-up locations, tap-to-call, 30-second feedback
                  chips, learner progress notes, plus monthly hours and pay.
                </p>
              </div>

              <div className="rounded-2xl bg-graphite/70 border border-[var(--color-line)] p-4 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-crimson/15 text-crimson">
                    <MapPin className="h-4 w-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-text font-semibold truncate">07:00 AM · Aarav Kulkarni</p>
                    <p className="text-faint truncate">FC Road pick-up · Lesson 12 of 20</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--color-line)] bg-coal px-3 py-1 text-subtle">
                  Rate lesson
                </span>
              </div>
            </div>
          </div>

          {/* Right tall column card (School office) */}
          <div className="lg:col-span-5 dark-card flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-crimson">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
                For the school office
              </div>
              <h3 className="mt-3 font-[family-name:var(--font-display-home)] text-2xl font-bold text-text">
                Run every desk without the whiteboard.
              </h3>
              <p className="mt-2 text-sm text-subtle leading-relaxed">
                Track enquiries from first phone call, build clash-free timetables, watch vehicle
                paperwork expiries, issue GST bills, and review monthly reports.
              </p>
            </div>

            <div className="rounded-2xl bg-graphite/70 border border-[var(--color-line)] p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--color-line)] pb-2.5">
                <span className="flex items-center gap-2 text-text font-semibold">
                  <CalendarClock className="h-4 w-4 text-crimson" strokeWidth={1.5} />
                  Today&apos;s checks
                </span>
                <span className="text-faint">Zero clashes</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-coal border border-[var(--color-line)] px-3 py-2.5">
                  <span className="text-subtle">Timetable conflict guard</span>
                  <span className="text-success font-semibold">Active</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-coal border border-[var(--color-line)] px-3 py-2.5">
                  <span className="text-subtle">Insurance &amp; PUC reminders</span>
                  <span className="text-crimson font-semibold">30 / 15 / 7d</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-coal border border-[var(--color-line)] px-3 py-2.5">
                  <span className="flex items-center gap-1.5 text-subtle">
                    <IndianRupee className="h-3.5 w-3.5 text-faint" strokeWidth={1.5} />
                    GST + govt fee split
                  </span>
                  <span className="text-text font-semibold">Separate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
