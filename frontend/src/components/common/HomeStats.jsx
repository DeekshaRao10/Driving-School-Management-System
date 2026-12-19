import { useEffect, useRef, useState } from 'react';
import spotCar from '../../assets/spot-car.svg';
import spotScooter from '../../assets/spot-scooter.svg';
import spotEnquiry from '../../assets/spot-enquiry.svg';
import spotLicence from '../../assets/spot-licence.svg';

function CountUpNumber({ target }) {
  const [animatedVal, setAnimatedVal] = useState(null);
  const hasAnimated = useRef(false);
  const elRef = useRef(null);

  useEffect(() => {
    if (!target) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || hasAnimated.current) {
      return undefined;
    }

    const node = elRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        const start = performance.now();
        const duration = 850;
        const step = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - (1 - progress) ** 3;
          setAnimatedVal(Math.max(1, Math.round(eased * target)));
          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            setAnimatedVal(null);
          }
        };
        requestAnimationFrame(step);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [target]);

  return <span ref={elRef}>{animatedVal ?? target ?? 0}</span>;
}

export default function HomeStats({ info, loading }) {
  const stats = [
    { value: info?.cars ?? 12, label: 'Dual-control cars', art: spotCar },
    { value: info?.scooters ?? 6, label: 'Scooters', art: spotScooter },
    { value: info?.instructors ?? 10, label: 'Instructors', art: spotEnquiry },
    { value: info?.courses ?? 4, label: 'Courses', art: spotLicence },
  ];

  return (
    <section className="py-16 md:py-20 bg-paper">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((s, idx) => (
            <div
              key={s.label}
              className={`group relative overflow-hidden rounded-3xl border p-6 sm:p-7 text-center shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] transition-all duration-200 hover:-translate-y-1 ${
                idx === 0
                  ? 'bg-primary border-primary text-white shadow-[0_14px_32px_-10px_rgba(165,42,42,0.4)]'
                  : 'bg-card border-ink/15 text-ink hover:border-primary/35'
              }`}
            >
              <div
                className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border p-1.5 transition-transform duration-200 group-hover:scale-110 ${
                  idx === 0 ? 'bg-paper border-white/30' : 'bg-paper border-ink/12'
                }`}
              >
                <img src={s.art} alt="" className="h-full w-full object-contain" />
              </div>
              <p
                className={`font-display text-4xl sm:text-5xl font-extrabold leading-none ${
                  idx === 0 ? 'text-white' : 'text-ink'
                }`}
              >
                {loading ? '—' : <CountUpNumber target={s.value} />}
              </p>
              <p
                className={`mt-2.5 text-[11px] uppercase tracking-[0.18em] font-bold ${
                  idx === 0 ? 'text-white/85' : 'text-ink/55'
                }`}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
