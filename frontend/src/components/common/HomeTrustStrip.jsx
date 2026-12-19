import { Car, MapPin, IdCard, ClipboardCheck, Wallet } from 'lucide-react';

const ITEMS = [
  { icon: Car, label: 'Dual-control cars' },
  { icon: MapPin, label: 'Home pick-up' },
  { icon: IdCard, label: 'RTO test support' },
  { icon: ClipboardCheck, label: 'Practice tests' },
  { icon: Wallet, label: 'Cash, card & UPI' },
];

export default function HomeTrustStrip() {
  return (
    <section className="border-y border-[var(--color-line)] bg-void py-12">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <p className="text-sm sm:text-base font-semibold text-text">
          Everything you need, from first call to licence day
        </p>
        <p className="text-xs text-faint mt-1">
          Structured driving training across Pune without paper registers
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="group inline-flex items-center gap-2.5 text-subtle hover:text-text transition-colors duration-200"
              >
                <Icon
                  className="h-4 w-4 text-faint group-hover:text-crimson transition-colors"
                  strokeWidth={1.5}
                />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
