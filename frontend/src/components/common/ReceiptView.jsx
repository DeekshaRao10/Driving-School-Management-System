import { Printer } from 'lucide-react';
import { formatINR, formatDate, titleCase } from '../../services/format';
import { DEFAULT_SETTINGS } from '../../services/constants';
import Button from './Button';

export default function ReceiptView({ payment, settings = DEFAULT_SETTINGS }) {
  if (!payment) return null;
  const school = { ...DEFAULT_SETTINGS, ...settings };

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-6 shadow-[0_8px_24px_-6px_rgba(24,24,27,0.08)] space-y-4">
      <div className="flex items-start justify-between border-b border-ink/10 pb-3">
        <div>
          <p className="font-display text-lg font-extrabold">{school.school_name}</p>
          <p className="text-xs text-ink/70">{school.school_address}</p>
        </div>
        <span className="nb-badge bg-accent text-ink">Payment Receipt</span>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs font-bold uppercase text-ink/60">Receipt #</dt>
          <dd className="font-mono font-bold">FG-RCP-{String(payment.id).padStart(4, '0')}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-ink/60">Date</dt>
          <dd className="font-mono font-bold">{formatDate(payment.payment_date)}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-ink/60">Received From</dt>
          <dd className="font-bold">{payment.learner_name}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-ink/60">Method & Ref</dt>
          <dd className="font-mono font-bold">
            {payment.payment_method} · {payment.reference_no || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-ink/60">Payment For</dt>
          <dd className="font-bold">{titleCase(payment.payment_type)}</dd>
        </div>
        <div>
          <dt className="text-xs font-bold uppercase text-ink/60">Amount Paid</dt>
          <dd className="font-mono text-xl font-extrabold text-ink">{formatINR(payment.amount)}</dd>
        </div>
      </dl>

      <div className="flex justify-end pt-2 no-print">
        <Button size="sm" variant="secondary" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print Receipt
        </Button>
      </div>
    </div>
  );
}
