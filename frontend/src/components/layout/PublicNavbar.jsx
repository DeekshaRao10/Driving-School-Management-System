import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { TOKEN_STORAGE_KEY } from '../../services/api';
import logoSvg from '../../assets/logo.svg';

const NAV_LINKS = [
  { id: 'how-it-works', label: 'How it works' },
  { id: 'courses', label: 'Courses' },
  { id: 'journey', label: 'Licence journey' },
  { id: 'faq', label: 'FAQ' },
  { id: 'contact', label: 'Contact' },
];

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
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 ed-btn-primary"
      >
        Skip to content
      </a>

      <header className="fixed top-0 inset-x-0 z-40 px-4 sm:px-6 pt-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Editorial Brand Mark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 rounded-full bg-card/90 backdrop-blur-md border border-ink/15 pl-1.5 pr-4 py-1 shadow-xs focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            <img src={logoSvg} alt="FirstGear logo" className="h-8 w-8" />
            <span className="font-display text-base font-extrabold tracking-tight text-ink">
              FirstGear
            </span>
          </a>

          {/* Floating Editorial Parchment Pill Navigation */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-1 rounded-full bg-card/90 backdrop-blur-md border border-ink/15 shadow-[0_10px_28px_-10px_rgba(28,25,23,0.14)] px-2 py-1.5"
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                    isActive
                      ? 'bg-blush text-primary font-bold'
                      : 'text-ink/70 hover:text-ink hover:bg-muted/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <span className="mx-1 h-3.5 w-px bg-ink/12" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onOpenEnquiry?.()}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold text-primary hover:bg-blush transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
            >
              Enquire
            </button>
          </nav>

          {/* Auth Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            {hasToken ? (
              <Link to="/dashboard" className="ed-btn-primary py-2 px-5 text-xs">
                Go to dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link to="/signin" className="ed-btn-secondary py-2 px-4 text-xs">
                  Log in
                </Link>
                <Link to="/signup" className="ed-btn-primary py-2 px-5 text-xs">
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
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full bg-card/90 backdrop-blur-md border border-ink/15 text-ink shadow-xs cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Paper Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-paper/95 backdrop-blur-xl flex flex-col justify-between p-6 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2.5">
              <img src={logoSvg} alt="FirstGear logo" className="h-9 w-9" />
              <span className="font-display text-lg font-extrabold text-ink">FirstGear</span>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-card text-ink cursor-pointer"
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
                className="font-display text-3xl font-extrabold text-ink hover:text-primary transition-colors py-1"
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
              className="text-left font-display text-3xl font-extrabold text-primary py-1 cursor-pointer"
            >
              Send an enquiry
            </button>
          </nav>

          <div className="flex flex-col gap-3 pt-4 border-t border-ink/12">
            {hasToken ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="ed-btn-primary w-full justify-center"
              >
                Go to dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="ed-btn-primary w-full justify-center"
                >
                  Sign up
                </Link>
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="ed-btn-secondary w-full justify-center"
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
