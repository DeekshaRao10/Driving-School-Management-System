import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { TOKEN_STORAGE_KEY } from '../../services/api';

const NAV_LINKS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'courses', label: 'Courses' },
  { id: 'journey', label: 'Licence journey' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
];

export function BrandMark() {
  return (
    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black border border-white/15 font-[family-name:var(--font-display-home)] text-base font-extrabold italic text-white shadow-sm">
      F
    </span>
  );
}

export default function PublicNavbar({ onOpenEnquiry }) {
  const [activeId, setActiveId] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasToken] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const handleScrollTo = (id) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 btn-red"
      >
        Skip to content
      </a>

      <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-crimson focus-visible:outline-offset-4 rounded-xl"
          >
            <BrandMark />
            <span className="font-[family-name:var(--font-display-home)] text-lg font-extrabold tracking-tight text-text">
              FirstGear
            </span>
          </a>

          {/* Center-Right Floating Glass Pill Nav */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-1 glass-pill px-2.5 py-1.5"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleScrollTo(item.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-crimson focus-visible:outline-offset-2 ${
                    isActive
                      ? 'text-text bg-white/10'
                      : 'text-subtle hover:text-text'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <span className="mx-1 h-3.5 w-px bg-[var(--color-line)]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onOpenEnquiry?.()}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-crimson hover:text-white hover:bg-crimson/20 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-crimson focus-visible:outline-offset-2"
            >
              Enquire
            </button>
          </nav>

          {/* Auth Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            {hasToken ? (
              <Link to="/dashboard" className="btn-red py-2 px-5 text-xs">
                Go to dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link to="/signin" className="btn-ghost py-2 px-4 text-xs">
                  Log in
                </Link>
                <Link to="/signup" className="btn-red py-2 px-5 text-xs">
                  Sign up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full glass-pill text-text cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Dark Glass Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-2xl flex flex-col justify-between p-6 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5">
              <BrandMark />
              <span className="font-[family-name:var(--font-display-home)] text-lg font-extrabold text-text">
                FirstGear
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-line)] bg-coal text-text cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile sections" className="flex flex-col gap-3 my-auto py-8">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleScrollTo(item.id);
                }}
                className="font-[family-name:var(--font-display-home)] text-3xl font-extrabold italic text-text hover:text-crimson transition-colors py-1"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenEnquiry?.();
              }}
              className="text-left font-[family-name:var(--font-display-home)] text-3xl font-extrabold italic text-crimson py-1 cursor-pointer"
            >
              Send an enquiry
            </button>
          </nav>

          <div className="flex flex-col gap-3 pt-4 border-t border-[var(--color-line)]">
            {hasToken ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="btn-red w-full justify-center"
              >
                Go to dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-red w-full justify-center"
                >
                  Sign up
                </Link>
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="btn-ghost w-full justify-center"
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
