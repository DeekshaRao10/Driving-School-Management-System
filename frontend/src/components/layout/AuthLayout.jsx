import logoSvg from '../../assets/logo.svg';
import authIllust from '../../assets/auth-illustration.svg';

export default function AuthLayout({
  children,
  title,
  subtitle,
  accent = 'bg-primary',
}) {
  return (
    <div className="min-h-screen bg-paper flex flex-col lg:flex-row">
      {/* Left split Neobrutal panel */}
      <div
        className={`lg:w-5/12 xl:w-1/2 ${accent} border-b-[3px] lg:border-b-0 lg:border-r-[3px] border-ink p-6 sm:p-10 flex flex-col justify-between transition-colors duration-200`}
      >
        <div className="flex items-center gap-3">
          <img src={logoSvg} alt="FirstGear logo" className="h-11 w-11" />
          <div>
            <p className="font-display text-xl font-extrabold leading-none">FirstGear</p>
            <p className="text-xs font-bold uppercase tracking-wider text-ink/75">
              Driving School · Pune
            </p>
          </div>
        </div>

        <div className="my-8 lg:my-12 space-y-6">
          <h1 className="font-display text-3xl sm:text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight">
            Learn to drive. Skip the whiteboard.
          </h1>
          <p className="text-sm sm:text-base font-semibold text-ink/80 max-w-md">
            From your first call to the day you drive away with a permanent licence — lessons,
            skill tracking, mock tests and RTO paperwork in one place.
          </p>
          <div className="hidden sm:block rounded-md border-[3px] border-ink bg-paper p-3 shadow-[6px_6px_0_0_#000] max-w-md">
            <img
              src={authIllust}
              alt="FirstGear dual-control driving school car illustration"
              className="w-full h-auto"
            />
          </div>
        </div>

        <p className="text-xs font-bold font-mono text-ink/75">
          12 dual-control cars · 6 scooters · 10 instructors · Pune RTO
        </p>
      </div>

      {/* Right form card */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-lg rounded-md border-[3px] border-ink bg-card p-6 sm:p-8 shadow-[6px_6px_0_0_#000]">
          {title && (
            <div className="mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">{title}</h2>
              {subtitle && <p className="text-sm font-medium text-ink/70 mt-1">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
