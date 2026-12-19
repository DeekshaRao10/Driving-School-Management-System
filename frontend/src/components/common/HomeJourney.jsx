import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';
import heroStudent from '../../assets/hero-student.svg';
import spotCar from '../../assets/spot-car.svg';

const MILESTONES = [
  { step: '01', title: 'Enquiry', detail: 'Call, WhatsApp, or website form' },
  { step: '02', title: 'Enroll', detail: 'Pick a course & complete profile' },
  { step: '03', title: "Learner's licence", detail: 'Online test on road signs & rules' },
  { step: '04', title: 'Lessons + practice tests', detail: 'On-road drives & 80%+ mock score' },
  { step: '05', title: 'Wait at least 30 days', detail: 'Mandatory cooling window after LL' },
  { step: '06', title: 'RTO driving test', detail: 'Attempt with our familiar car' },
  { step: '07', title: 'Licence', detail: 'Drive home with your permanent DL' },
];

export default function HomeJourney() {
  const sectionRef = useRef(null);
  const [progress, setProgress] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
      : 0.4
  );

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const raw = (vh * 0.72 - rect.top) / Math.max(1, rect.height * 0.75);
      setProgress(Math.max(0.14, Math.min(1, raw)));
    };

    const rafId = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const litCount = Math.max(1, Math.round(progress * MILESTONES.length));

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="py-20 md:py-28 scroll-mt-24 bg-card/65 border-t border-ink/10"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              LICENCE JOURNEY
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink mt-2">
              From L-plate to licence.
            </h2>
          </div>

          <img
            src={heroStudent}
            alt="Learner with Pune L-plate car"
            className="h-32 w-44 object-contain shrink-0 fg-sway"
          />
        </div>

        {/* Horizontal editorial timeline (vertical on mobile) */}
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-4 left-4 right-[calc((100%-13rem)/7)] h-0.5 bg-ink/12 rounded-full"
          >
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
            <img
              src={spotCar}
              alt=""
              style={{ left: `${Math.max(2, Math.min(98, Math.round(progress * 100)))}%` }}
              className="absolute -top-7 -translate-x-1/2 h-7 w-7 object-contain transition-all duration-300 fg-car-bob"
            />
          </div>

          <ol className="grid grid-cols-1 lg:grid-cols-7 gap-6 lg:gap-4 relative">
            {MILESTONES.map((m, idx) => {
              const lit = idx < litCount;
              const isHead = idx === litCount - 1;
              return (
                <li key={m.step} className="flex lg:flex-col items-start gap-4 lg:gap-3">
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-extrabold transition-all duration-300 ${
                      lit
                        ? `bg-primary border-primary text-white shadow-[0_6px_16px_-4px_rgba(165,42,42,0.45)] ${
                            isHead ? 'fg-pulse-ring' : ''
                          }`
                        : 'bg-card border-ink/20 text-ink/45'
                    }`}
                  >
                    {m.step}
                  </span>
                  <div>
                    <p
                      className={`text-sm font-extrabold transition-colors ${
                        lit ? 'text-ink' : 'text-ink/60'
                      }`}
                    >
                      {m.title}
                    </p>
                    <p className="text-xs font-medium text-ink/55 mt-1 leading-relaxed">
                      {m.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* LL validity & 30-day rule editorial callout */}
        <div className="mt-12 rounded-3xl border border-primary/25 border-l-4 border-l-primary bg-blush/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-card border border-primary/25 text-primary">
            <Clock className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <p className="text-sm font-medium text-ink/80 leading-relaxed">
            Your learner&apos;s licence is valid for <span className="text-ink font-extrabold">6 months</span>, and the driving test can be taken at least{' '}
            <span className="text-ink font-extrabold">30 days</span> after you get it. We track
            these dates and remind you before anything runs out.
          </p>
        </div>
      </div>
    </section>
  );
}
