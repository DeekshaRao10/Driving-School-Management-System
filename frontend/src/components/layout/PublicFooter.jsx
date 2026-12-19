import { Link } from 'react-router-dom';
import { SCHOOL_INFO } from '../../services/constants';
import logoSvg from '../../assets/logo.svg';

export default function PublicFooter({ onOpenEnquiry }) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-card border-t border-ink/12 pt-16 pb-10 overflow-hidden">
      {/* Editorial FIRSTGEAR background watermark behind footer columns */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden fg-sway"
      >
        <p
          className="font-display font-extrabold tracking-tighter text-[16vw] leading-none whitespace-nowrap"
          style={{
            WebkitTextStroke: '1.5px rgba(165, 42, 42, 0.24)',
            color: 'rgba(165, 42, 42, 0.06)',
          }}
        >
          FIRSTGEAR
        </p>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-ink/12">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <img src={logoSvg} alt="FirstGear logo" className="h-10 w-10" />
              <div>
                <p className="font-display text-lg font-extrabold text-ink leading-none">
                  FirstGear
                </p>
                <p className="text-[11px] font-bold uppercase tracking-widest text-primary mt-0.5">
                  Driving School · Pune
                </p>
              </div>
            </div>
            <p className="text-sm text-ink/65 max-w-sm leading-relaxed">
              Pune&apos;s driving school — from first phone call and practice tests to the day you
              drive away with your permanent licence.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Explore</p>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <a href="#how-it-works" className="text-ink/70 hover:text-primary transition-colors">
                  How it works
                </a>
              </li>
              <li>
                <a href="#courses" className="text-ink/70 hover:text-primary transition-colors">
                  Courses
                </a>
              </li>
              <li>
                <a href="#journey" className="text-ink/70 hover:text-primary transition-colors">
                  Licence journey
                </a>
              </li>
              <li>
                <a href="#faq" className="text-ink/70 hover:text-primary transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenEnquiry?.()}
                  className="text-ink/70 hover:text-primary transition-colors cursor-pointer"
                >
                  Enquire
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Account</p>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link to="/signin" className="text-ink/70 hover:text-primary transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/signup" className="text-ink/70 hover:text-primary transition-colors">
                  Sign up
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-ink/70 hover:text-primary transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Contact</p>
            <ul className="space-y-2.5 text-sm text-ink/70 font-medium">
              <li>{SCHOOL_INFO.phoneDisplay}</li>
              <li>
                <a
                  href={`mailto:${SCHOOL_INFO.email}?subject=${encodeURIComponent('FirstGear Driving School Enquiry')}`}
                  className="hover:text-primary transition-colors"
                >
                  {SCHOOL_INFO.email}
                </a>
              </li>
              <li className="text-ink/55">{SCHOOL_INFO.address}</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-ink/55 font-medium">
          <p>© {year} FirstGear Driving School, Pune.</p>
          <p>Operating hours: {SCHOOL_INFO.timings}</p>
        </div>
      </div>
    </footer>
  );
}
