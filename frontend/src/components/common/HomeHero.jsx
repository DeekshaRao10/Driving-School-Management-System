import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, CheckCircle2 } from 'lucide-react';
import authIllust from '../../assets/auth-illustration.svg';
import spotCar from '../../assets/spot-car.svg';

export default function HomeHero() {
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    setPointerOffset({ x, y });
  };

  const scrollToEnquire = () => {
    document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      className="relative min-h-[92vh] flex items-center bg-paper pt-28 pb-20 px-6 overflow-hidden"
    >
      {/* Subtle newsprint architectural rules in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-ink/12"
      />

      <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Editorial Typography & CTAs */}
        <div className="lg:col-span-6 space-y-6 fg-page">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-blush px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-primary fg-pulse-ring" aria-hidden="true" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              Driving school · Pune
            </span>
          </div>

          <h1 className="font-display font-extrabold text-5xl sm:text-6xl xl:text-[4.25rem] leading-[0.98] text-ink">
            Every great adventure
            <span className="block mt-2 text-primary relative w-fit">
              starts with a first drive
              <svg
                aria-hidden="true"
                viewBox="0 0 320 14"
                className="w-full h-3 mt-1 text-primary/60 overflow-visible"
                fill="none"
              >
                <path
                  d="M2 9 Q90 2 180 8 T318 6"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="fg-dash-flow"
                />
              </svg>
            </span>
          </h1>

          <p className="text-base sm:text-lg font-medium text-ink/65 max-w-lg leading-relaxed">
            Scooter or car, first lesson to licence day. Book lessons, track your progress and get
            RTO help, all in one place.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <Link to="/signup?start=1" className="ed-btn-primary">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
            <button type="button" onClick={scrollToEnquire} className="ed-btn-secondary">
              Send an enquiry
            </button>
          </div>

          <div className="pt-1">
            <Link
              to="/signin"
              className="text-xs font-bold uppercase tracking-wider text-ink/55 hover:text-primary transition-colors"
            >
              Already a student? Log in →
            </Link>
          </div>
        </div>

        {/* Right Framed Editorial Art Canvas with Animated Vignette */}
        <div className="lg:col-span-6 relative flex items-center justify-center fg-pop">
          <div className="relative w-full max-w-lg rounded-[2rem] border border-ink/15 bg-card p-5 sm:p-7 shadow-[0_22px_60px_-18px_rgba(28,25,23,0.14)] overflow-hidden">
            {/* Soft blush backdrop circle behind character illustration */}
            <div
              aria-hidden="true"
              className="absolute top-6 right-6 h-52 w-52 rounded-full bg-blush/85 -z-0"
            />

            {/* Floating art scene with gentle pointer response */}
            <div
              style={{
                transform: `translate3d(${pointerOffset.x * 0.5}px, ${pointerOffset.y * 0.5}px, 0)`,
              }}
              className="relative z-10 transition-transform duration-500 ease-out"
            >
              <img
                src={authIllust}
                alt="FirstGear instructor explaining driving routes to Pune learners"
                className="w-full h-auto fg-float"
              />
            </div>

            {/* Editorial live lesson strip anchored at base */}
            <div className="relative z-10 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-ink/12">
              <div className="rounded-2xl border border-ink/12 bg-paper px-3.5 py-2.5 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blush text-primary">
                  <CalendarClock className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-ink/50">
                    Next Lesson · 7:00 AM
                  </p>
                  <p className="text-xs font-extrabold text-ink truncate">Lesson 12 of 20</p>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-ink/10 overflow-hidden">
                    <div className="h-full w-3/5 rounded-full bg-primary fg-bar-grow" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-primary/25 bg-blush/55 px-3.5 py-2.5 flex items-center gap-2.5">
                <img src={spotCar} alt="" className="h-7 w-7 shrink-0 object-contain fg-car-bob" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-primary">
                    Ready for RTO
                  </p>
                  <p className="text-xs font-extrabold text-ink flex items-center gap-1 truncate">
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0" />
                    86% practice score
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
