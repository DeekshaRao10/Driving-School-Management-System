import { Link } from 'react-router-dom';
import { Phone, MessageSquare, Mail, MapPin, Clock, ArrowRight } from 'lucide-react';
import { SCHOOL_INFO } from '../../services/constants';
import heroAdmin from '../../assets/hero-admin.svg';

export default function HomeContact({ lessonHours }) {
  const scrollToEnquire = () => {
    document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden py-20 md:py-28 scroll-mt-24 bg-paper border-t border-ink/10"
    >
      {/* Large editorial FIRSTGEAR watermark background */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden fg-sway"
      >
        <p
          className="font-display font-extrabold tracking-tighter text-[18vw] leading-none whitespace-nowrap"
          style={{
            WebkitTextStroke: '2px rgba(165, 42, 42, 0.34)',
            color: 'rgba(165, 42, 42, 0.10)',
          }}
        >
          FIRSTGEAR
        </p>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 space-y-6">
        {/* Framed Editorial Closing CTA Banner */}
        <div className="rounded-3xl border border-ink/15 bg-blush/55 backdrop-blur-xs p-8 sm:p-12 shadow-[0_14px_40px_-14px_rgba(28,25,23,0.1)] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
              GET STARTED
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-ink leading-tight">
              Ready to take the wheel?
            </h2>
            <p className="text-sm sm:text-base font-medium text-ink/70 max-w-xl">
              Create your account in two minutes or send an enquiry and let our Pune desk call you
              back.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/signup?start=1" className="ed-btn-primary">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={scrollToEnquire} className="ed-btn-secondary">
                Send an enquiry
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <img
              src={heroAdmin}
              alt="FirstGear driving school Pune editorial illustration"
              className="w-full max-w-[260px] h-auto object-contain fg-float"
            />
          </div>
        </div>

        {/* Office & Timings Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-ink/15 bg-card/90 backdrop-blur-xs p-6 sm:p-7 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                CALL / VISIT
              </p>
              <h3 className="font-display text-2xl font-extrabold text-ink mt-2">
                FirstGear Office, {SCHOOL_INFO.city}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink/75">
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-primary shrink-0" strokeWidth={1.75} />
                  <span className="font-mono">{SCHOOL_INFO.phoneDisplay}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-ink/50 shrink-0" strokeWidth={1.75} />
                  <span>{SCHOOL_INFO.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-ink/50 shrink-0 mt-0.5" strokeWidth={1.75} />
                  <span>{SCHOOL_INFO.address}</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <a href={`tel:${SCHOOL_INFO.phoneHref}`} className="ed-btn-secondary py-2.5 px-5 text-xs">
                <Phone className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                Call now
              </a>
              <a
                href={`https://wa.me/${SCHOOL_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="ed-btn-secondary py-2.5 px-5 text-xs"
              >
                <MessageSquare className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-ink/15 bg-card/90 backdrop-blur-xs p-6 sm:p-7 shadow-[0_6px_24px_-8px_rgba(28,25,23,0.08)] flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                TIMINGS
              </p>
              <h3 className="font-display text-2xl font-extrabold text-ink mt-2">
                Lessons {lessonHours ? `${lessonHours} IST` : '6:00 AM – 8:00 PM'}
              </h3>
              <p className="mt-3 text-sm font-medium text-ink/70 leading-relaxed">
                Morning and evening instructor shifts run seven days a week across Pune. Practice
                tests and online booking are open 24/7 from your student portal.
              </p>
            </div>

            <div className="rounded-2xl bg-paper border border-ink/12 px-4 py-3 flex items-center gap-3 text-xs font-bold text-ink/75">
              <Clock className="h-4 w-4 text-primary shrink-0" strokeWidth={1.75} />
              <span>Scooter 30 min · Car 45 min · Refresher 60 min</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
