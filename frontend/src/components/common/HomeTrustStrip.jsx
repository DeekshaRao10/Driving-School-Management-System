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
    <section className="border-y border-ink/12 bg-card/85 py-12">
      <div className="max-w-6xl mx-auto px-6 text-center">
        <p className="font-display text-sm sm:text-base font-extrabold text-ink">
          Everything you need, from first call to licence day
        </p>
        <p className="text-xs font-medium text-ink/55 mt-1">
          Structured driving training across Pune without paper registers
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="group inline-flex items-center gap-2.5 rounded-full border border-ink/10 bg-paper px-4 py-2 text-ink/75 hover:border-primary/35 hover:text-primary transition-all duration-200"
              >
                <Icon
                  className="h-4 w-4 text-primary/80 group-hover:text-primary transition-colors"
                  strokeWidth={1.75}
                />
                <span className="text-xs sm:text-sm font-bold">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
