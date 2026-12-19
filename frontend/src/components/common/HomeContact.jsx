import { Link } from 'react-router-dom';
import { Phone, MessageSquare, Mail, MapPin, Clock, ArrowRight } from 'lucide-react';
import { SCHOOL_INFO } from '../../services/constants';

export default function HomeContact({ lessonHours }) {
  const scrollToEnquire = () => {
    document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="contact" className="py-24 md:py-32 scroll-mt-24 border-t border-[var(--color-line)]">
      <div className="max-w-6xl mx-auto px-6 space-y-6">
        {/* Big closing CTA panel with hero glow inside */}
        <div className="relative overflow-hidden rounded-3xl bg-coal border border-[var(--color-line)] p-8 sm:p-14 text-center">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 glow-hero opacity-85" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 noise-overlay" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <p className="label text-subtle">GET STARTED</p>
            <h2 className="headline text-4xl sm:text-6xl mt-3">
              Ready to take the wheel?
            </h2>
            <p className="mt-4 text-sm sm:text-base text-subtle">
              Create your account in two minutes or send an enquiry and let our Pune desk call you
              back.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link to="/signup" className="btn-red">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={scrollToEnquire} className="btn-ghost">
                Send an enquiry
              </button>
            </div>
          </div>
        </div>

        {/* Two compact info cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="dark-card flex flex-col justify-between gap-6">
            <div>
              <p className="label">CALL / VISIT</p>
              <h3 className="font-[family-name:var(--font-display-home)] text-2xl font-bold text-text mt-2">
                FirstGear Office, {SCHOOL_INFO.city}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-subtle">
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-crimson shrink-0" strokeWidth={1.5} />
                  <span>{SCHOOL_INFO.phoneDisplay}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-faint shrink-0" strokeWidth={1.5} />
                  <span>{SCHOOL_INFO.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-faint shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span>{SCHOOL_INFO.address}</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap gap-3">
              <a href={`tel:${SCHOOL_INFO.phoneHref}`} className="btn-ghost py-2.5 px-5 text-xs">
                <Phone className="h-3.5 w-3.5 text-crimson" strokeWidth={1.5} />
                Call now
              </a>
              <a
                href={`https://wa.me/${SCHOOL_INFO.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost py-2.5 px-5 text-xs"
              >
                <MessageSquare className="h-3.5 w-3.5 text-crimson" strokeWidth={1.5} />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="dark-card flex flex-col justify-between gap-6">
            <div>
              <p className="label">TIMINGS</p>
              <h3 className="font-[family-name:var(--font-display-home)] text-2xl font-bold text-text mt-2">
                Lessons {lessonHours ? `${lessonHours} IST` : '6:00 AM – 8:00 PM'}
              </h3>
              <p className="mt-3 text-sm text-subtle leading-relaxed">
                Morning and evening instructor shifts run seven days a week across Pune. Practice
                tests and online booking are open 24/7 from your student portal.
              </p>
            </div>

            <div className="rounded-2xl bg-graphite/70 border border-[var(--color-line)] px-4 py-3 flex items-center gap-3 text-xs text-subtle">
              <Clock className="h-4 w-4 text-crimson shrink-0" strokeWidth={1.5} />
              <span>Scooter 30 min · Car 45 min · Refresher 60 min</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
