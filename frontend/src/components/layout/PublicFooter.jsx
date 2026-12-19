import { Link } from 'react-router-dom';
import { SCHOOL_INFO } from '../../services/constants';
import { BrandMark } from './PublicNavbar';

export default function PublicFooter({ onOpenEnquiry }) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-void border-t border-[var(--color-line)] pt-16 pb-8 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[var(--color-line)]">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-[family-name:var(--font-display-home)] text-lg font-extrabold text-text">
                FirstGear
              </span>
            </div>
            <p className="text-sm text-subtle max-w-sm leading-relaxed">
              Pune&apos;s driving school — from first phone call and practice tests to the day you
              drive away with your permanent licence.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="label">Explore</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#how-it-works" className="text-subtle hover:text-text transition-colors">
                  How it works
                </a>
              </li>
              <li>
                <a href="#courses" className="text-subtle hover:text-text transition-colors">
                  Courses
                </a>
              </li>
              <li>
                <a href="#journey" className="text-subtle hover:text-text transition-colors">
                  Licence journey
                </a>
              </li>
              <li>
                <a href="#faq" className="text-subtle hover:text-text transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenEnquiry?.()}
                  className="text-subtle hover:text-text transition-colors cursor-pointer"
                >
                  Enquire
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="label">Account</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/signin" className="text-subtle hover:text-text transition-colors">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/signup" className="text-subtle hover:text-text transition-colors">
                  Sign up
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-subtle hover:text-text transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="label">Contact</p>
            <ul className="space-y-2.5 text-sm text-subtle">
              <li>{SCHOOL_INFO.phoneDisplay}</li>
              <li>{SCHOOL_INFO.email}</li>
              <li className="text-faint">{SCHOOL_INFO.address}</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-faint">
          <p>© {year} FirstGear Driving School, Pune.</p>
          <p>Operating hours: {SCHOOL_INFO.timings}</p>
        </div>
      </div>

      {/* Giant faint outlined editorial wordmark */}
      <div
        aria-hidden="true"
        className="mt-10 select-none pointer-events-none text-center overflow-hidden"
      >
        <p
          className="font-[family-name:var(--font-display-home)] font-extrabold italic tracking-tighter text-[15vw] leading-[0.8]"
          style={{
            WebkitTextStroke: '1px rgba(255,255,255,0.06)',
            color: 'transparent',
          }}
        >
          FIRSTGEAR
        </p>
      </div>
    </footer>
  );
}
