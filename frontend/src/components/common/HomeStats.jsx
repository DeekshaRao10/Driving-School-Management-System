import { useEffect, useRef, useState } from 'react';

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
    { value: info?.cars ?? 12, label: 'Dual-control cars' },
    { value: info?.scooters ?? 6, label: 'Scooters' },
    { value: info?.instructors ?? 10, label: 'Instructors' },
    { value: info?.courses ?? 4, label: 'Courses' },
  ];

  return (
    <section className="relative py-20 md:py-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 glow-soft"
      />
      <div className="relative max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((s) => (
            <div key={s.label} className="dark-card p-6 sm:p-8 text-center">
              <p className="font-[family-name:var(--font-display-home)] text-5xl sm:text-6xl font-extrabold italic text-text tracking-tight leading-none">
                {loading ? '—' : <CountUpNumber target={s.value} />}
              </p>
              <p className="mt-3 text-xs uppercase tracking-[0.18em] font-semibold text-faint">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
