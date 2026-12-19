import { useEffect, useRef, useState } from 'react';
import { Clock } from 'lucide-react';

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
      className="py-24 md:py-32 scroll-mt-24 border-t border-[var(--color-line)]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div>
          <p className="label">LICENCE JOURNEY</p>
          <h2 className="headline text-4xl sm:text-5xl mt-3">From L-plate to licence.</h2>
        </div>

        {/* Desktop horizontal timeline / Mobile vertical timeline */}
        <div className="relative mt-14">
          {/* Desktop track */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-4 left-4 right-4 h-px bg-[var(--color-line)]"
          >
            <div
              className="h-full bg-crimson shadow-[0_0_12px_rgba(229,50,45,0.8)] transition-all duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <ol className="grid grid-cols-1 lg:grid-cols-7 gap-6 lg:gap-4 relative">
            {MILESTONES.map((m, idx) => {
              const lit = idx < litCount;
              return (
                <li key={m.step} className="flex lg:flex-col items-start gap-4 lg:gap-3">
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-bold transition-all duration-300 ${
                        lit
                          ? 'bg-crimson border-crimson text-white shadow-[0_0_20px_rgba(229,50,45,0.65)]'
                          : 'bg-coal border-[var(--color-line)] text-faint'
                      }`}
                    >
                      {m.step}
                    </span>
                  </div>
                  <div>
                    <p
                      className={`text-sm font-semibold transition-colors ${
                        lit ? 'text-text' : 'text-subtle'
                      }`}
                    >
                      {m.title}
                    </p>
                    <p className="text-xs text-faint mt-1 leading-relaxed">{m.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* LL validity & 30-day rule card */}
        <div className="dark-card mt-12 border-l-2 border-l-crimson flex flex-col sm:flex-row sm:items-center gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson/15 border border-crimson/35 text-crimson">
            <Clock className="h-5 w-5" strokeWidth={1.5} />
          </span>
          <p className="text-sm text-subtle leading-relaxed">
            Your learner&apos;s licence is valid for <span className="text-text font-semibold">6 months</span>, and the driving test can be taken at least{' '}
            <span className="text-text font-semibold">30 days</span> after you get it. We track
            these dates and remind you before anything runs out.
          </p>
        </div>
      </div>
    </section>
  );
}
