import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, CheckCircle2, MapPin } from 'lucide-react';

export default function HomeHero() {
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 28;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
    setPointerOffset({ x, y });
  };

  const scrollToEnquire = () => {
    document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-void pt-28 pb-16 px-6"
    >
      {/* Crimson radial glow background (smaller on mobile, interactive gently on desktop) */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${pointerOffset.x}px, ${pointerOffset.y}px, 0)`,
        }}
        className="pointer-events-none absolute -inset-16 md:inset-0 glow-hero glow-pulse transition-transform duration-700 ease-out"
      />
      {/* Subtle grain overlay to avoid gradient banding */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 noise-overlay" />

      <div className="relative z-10 max-w-5xl mx-auto w-full text-center flex flex-col items-center">
        {/* Top chip */}
        <div className="glass-pill inline-flex items-center gap-2.5 px-4 py-1.5 mb-8">
          <span className="h-2 w-2 rounded-full bg-crimson shadow-[0_0_10px_#E5322D]" aria-hidden="true" />
          <span className="label text-subtle tracking-[0.2em]">Driving school · Pune</span>
        </div>

        {/* Hero Headline */}
        <h1 className="headline headline-gradient text-5xl sm:text-7xl md:text-8xl lg:text-[7.25rem] max-w-4xl">
          Learn to drive.
          <span className="block mt-2 sm:mt-3 text-3xl sm:text-5xl md:text-6xl text-subtle font-bold not-italic tracking-tight">
            Skip the whiteboard.
          </span>
        </h1>

        <p className="mt-7 text-base sm:text-lg text-subtle max-w-xl leading-relaxed">
          Scooter or car, first lesson to licence day. Book lessons, track your progress and get
          RTO help, all in one place.
        </p>

        {/* Hero CTAs */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link to="/signup" className="btn-red">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
          <button type="button" onClick={scrollToEnquire} className="btn-ghost">
            Send an enquiry
          </button>
        </div>

        <Link
          to="/signin"
          className="mt-6 text-xs font-medium text-faint hover:text-text transition-colors"
        >
          Already a student? Log in →
        </Link>

        {/* Desktop 3D-tilted preview card */}
        <div
          aria-hidden="true"
          className="hidden lg:block relative mt-14 w-full max-w-xl select-none pointer-events-none"
        >
          <div className="absolute -inset-6 glow-soft rounded-full blur-2xl" />
          <div className="relative home-tilt-card rounded-3xl bg-coal/90 border border-white/15 p-6 text-left shadow-[0_30px_90px_rgba(0,0,0,0.85)] backdrop-blur-md">
            <div className="flex items-center justify-between gap-4 border-b border-[var(--color-line)] pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-crimson/15 border border-crimson/35 text-crimson">
                  <CalendarClock className="h-5 w-5" strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-faint font-semibold">
                    Next lesson
                  </p>
                  <p className="text-base font-semibold text-text">7:00 AM · Car Learner</p>
                </div>
              </div>
              <span className="rounded-full bg-success/15 border border-success/30 px-3 py-1 text-[11px] font-semibold text-success">
                Confirmed
              </span>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-subtle font-medium">Course progress</span>
                <span className="text-text font-semibold">Lesson 12 of 20</span>
              </div>
              <div className="h-2 w-full rounded-full bg-graphite overflow-hidden border border-[var(--color-line)]">
                <div className="h-full w-3/5 rounded-full bg-crimson shadow-[0_0_16px_rgba(229,50,45,0.7)]" />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-graphite/80 border border-[var(--color-line)] px-3.5 py-2.5 flex items-center gap-2 text-subtle">
                <MapPin className="h-3.5 w-3.5 text-crimson shrink-0" strokeWidth={1.5} />
                <span className="truncate">Kothrud pick-up · MH12 AB 1234</span>
              </div>
              <div className="rounded-2xl bg-graphite/80 border border-[var(--color-line)] px-3.5 py-2.5 flex items-center gap-2 text-subtle">
                <CheckCircle2 className="h-3.5 w-3.5 text-crimson shrink-0" strokeWidth={1.5} />
                <span className="truncate">Practice test readiness: 86%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
