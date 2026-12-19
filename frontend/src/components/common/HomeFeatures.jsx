import { CalendarClock, ClipboardCheck, ShieldCheck, Car, MapPin, IndianRupee } from 'lucide-react';
import heroAdmin from '../../assets/hero-admin.svg';
import heroInstructor from '../../assets/hero-instructor.svg';

export default function HomeFeatures() {
  return (
    <section className="py-20 md:py-28 bg-paper border-t border-ink/10">
      <div className="max-w-6xl mx-auto px-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
            ONE PLATFORM
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mt-2">
            Built for everyone at the school.
          </h2>
        </div>

        {/* Bento grid: 2 stacked on left + 1 tall illustrated card on right */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Students Card */}
            <div className="rounded-3xl border border-ink/15 bg-card p-6 sm:p-7 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-blush px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                  <ClipboardCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                  For students
                </div>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-ink">
                  Book slots, practice tests &amp; track every skill.
                </h3>
                <p className="mt-2 text-sm font-medium text-ink/65 leading-relaxed">
                  Self-booking across free time slots, day-before reminders, skill-by-skill
                  feedback, LL mock tests, live licence status, and GST receipts.
                </p>
              </div>

              <div className="rounded-2xl bg-paper border border-ink/12 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-ink">Skill readiness</span>
                  <span className="font-bold text-accent">3 mock tests ≥ 80%</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { label: 'Hill start', val: '4 / 5' },
                    { label: 'Reverse park', val: '4 / 5' },
                    { label: 'Clutch', val: '5 / 5' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl bg-card border border-ink/10 px-3 py-2"
                    >
                      <p className="text-[11px] text-ink/55 font-medium">{s.label}</p>
                      <p className="font-mono text-ink font-extrabold mt-0.5">{s.val}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Instructors Card with floating art vignette */}
            <div className="rounded-3xl border border-ink/15 bg-card p-6 sm:p-7 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] flex flex-col justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-blush px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                    <Car className="h-3.5 w-3.5" strokeWidth={1.75} />
                    For instructors
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-extrabold text-ink">
                    Your day on one clean sheet.
                  </h3>
                  <p className="mt-2 text-sm font-medium text-ink/65 leading-relaxed">
                    Today&apos;s lessons with pick-up locations, tap-to-call, 30-second feedback
                    chips, learner progress notes, plus monthly hours and pay.
                  </p>
                </div>
                <img
                  src={heroInstructor}
                  alt="Driving instructor illustration"
                  className="h-28 w-36 object-contain shrink-0 fg-float self-center sm:self-auto"
                />
              </div>

              <div className="rounded-2xl bg-paper border border-ink/12 p-4 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blush text-primary">
                    <MapPin className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-ink font-extrabold truncate">07:00 AM · Aarav Kulkarni</p>
                    <p className="text-ink/55 font-medium truncate">FC Road pick-up · Lesson 12 of 20</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-primary/30 bg-blush px-3 py-1 font-bold text-primary">
                  Rate lesson
                </span>
              </div>
            </div>
          </div>

          {/* Right tall editorial card (School office) */}
          <div className="lg:col-span-5 rounded-3xl border border-ink/15 bg-blush/35 p-6 sm:p-7 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] flex flex-col justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-card border border-ink/12 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                For the school office
              </div>
              <h3 className="mt-3 font-display text-2xl font-extrabold text-ink">
                Run every desk without the whiteboard.
              </h3>
              <p className="mt-2 text-sm font-medium text-ink/65 leading-relaxed">
                Track enquiries from first phone call, build clash-free timetables, watch vehicle
                paperwork expiries, issue GST bills, and review monthly reports.
              </p>

              <div className="my-5 flex justify-center">
                <img
                  src={heroAdmin}
                  alt="School office control tower illustration"
                  className="h-44 w-56 object-contain fg-float"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-card border border-ink/12 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between border-b border-ink/10 pb-2">
                <span className="flex items-center gap-2 text-ink font-extrabold">
                  <CalendarClock className="h-4 w-4 text-primary" strokeWidth={1.75} />
                  Today&apos;s checks
                </span>
                <span className="font-semibold text-ink/55">Zero clashes</span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-paper border border-ink/10 px-3 py-2">
                <span className="font-medium text-ink/75">Timetable conflict guard</span>
                <span className="font-bold text-accent">Active</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-paper border border-ink/10 px-3 py-2">
                <span className="font-medium text-ink/75">Insurance &amp; PUC reminders</span>
                <span className="font-bold text-primary">30 / 15 / 7d</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-paper border border-ink/10 px-3 py-2">
                <span className="flex items-center gap-1.5 font-medium text-ink/75">
                  <IndianRupee className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                  GST + govt fee split
                </span>
                <span className="font-bold text-ink">Separate</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
