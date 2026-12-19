import logoSvg from '../../assets/logo.svg';
import authIllust from '../../assets/auth-illustration.svg';

export default function AuthLayout({
  children,
  title,
  subtitle,
}) {
  return (
    <div className="min-h-screen bg-paper flex flex-col lg:flex-row">
      {/* Left editorial illustrative showcase */}
      <div className="lg:w-1/2 bg-paper border-b lg:border-b-0 lg:border-r border-ink/15 p-6 sm:p-10 xl:p-14 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <img src={logoSvg} alt="FirstGear logo" className="h-11 w-11" />
          <div>
            <p className="font-display text-xl font-extrabold leading-none">FirstGear</p>
            <p className="text-xs font-semibold text-ink/55 mt-0.5">
              Driving School · Pune
            </p>
          </div>
        </div>

        <div className="my-6 lg:my-8 flex flex-col items-center text-center fg-page">
          <div className="w-full max-w-md mb-6">
            <img
              src={authIllust}
              alt="FirstGear editorial driving school illustration"
              className="w-full h-auto drop-shadow-sm fg-float"
            />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight max-w-md text-ink">
            Learn to drive. Skip the whiteboard.
          </h1>
          <p className="text-sm sm:text-base font-medium text-ink/60 max-w-md mt-3">
            From your first call to the day you drive away with a permanent licence — lessons,
            skill progress, mock tests and RTO paperwork in one place.
          </p>
        </div>

        <p className="text-xs font-medium text-ink/45 text-center lg:text-left">
          12 dual-control cars · 6 scooters · 10 instructors · Pune RTO
        </p>
      </div>

      {/* Right soft elevated form card */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10 bg-paper">
        <div className="w-full max-w-lg rounded-3xl border border-ink/15 bg-card p-6 sm:p-9 shadow-[0_16px_48px_-12px_rgba(28,25,23,0.1)] fg-pop">
          {title && (
            <div className="mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">{title}</h2>
              {subtitle && <p className="text-sm font-medium text-ink/60 mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
