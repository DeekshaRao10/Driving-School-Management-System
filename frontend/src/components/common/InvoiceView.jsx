import { Printer } from 'lucide-react';
import { formatINR, formatDate } from '../../services/format';
import { DEFAULT_SETTINGS } from '../../services/constants';
import Button from './Button';

export default function InvoiceView({ invoice, settings = DEFAULT_SETTINGS, showPrint = true }) {
  if (!invoice) return null;
  const school = { ...DEFAULT_SETTINGS, ...settings };
  const tuitionItems = (invoice.items || []).filter((i) => i.gst_applicable);
  const govtItems = (invoice.items || []).filter((i) => !i.gst_applicable);

  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6 shadow-[0_8px_24px_-6px_rgba(24,24,27,0.08)] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-4">
        <div>
          <p className="font-display text-xl font-extrabold">{school.school_name}</p>
          <p className="text-xs font-medium text-ink/75">{school.school_address}</p>
          <p className="text-xs font-mono font-bold mt-1">GSTIN: {school.gstin}</p>
        </div>
        <div className="text-left sm:text-right">
          <span className="nb-badge bg-primary text-ink">Tax Invoice</span>
          <p className="font-mono text-sm font-extrabold mt-1">{invoice.invoice_no}</p>
          <p className="text-xs text-ink/70">{formatDate(invoice.issued_at)}</p>
        </div>
      </div>

      {invoice.learner_name && (
        <div className="rounded border-2 border-ink bg-muted/60 p-3 text-sm">
          <span className="text-xs font-bold uppercase text-ink/60">Billed To: </span>
          <span className="font-bold">{invoice.learner_name}</span>
          {invoice.learner_phone && <span className="font-mono text-xs ml-2">({invoice.learner_phone})</span>}
          {invoice.learner_address && <p className="text-xs text-ink/70 mt-0.5">{invoice.learner_address}</p>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-ink bg-muted text-left">
              <th className="py-2 px-3 font-extrabold uppercase text-xs">Description</th>
              <th className="py-2 px-3 font-extrabold uppercase text-xs">Tax</th>
              <th className="py-2 px-3 font-extrabold uppercase text-xs text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {tuitionItems.map((it, i) => (
              <tr key={`t-${i}`} className="border-b border-ink/20">
                <td className="py-2.5 px-3 font-medium">{it.description}</td>
                <td className="py-2.5 px-3 font-mono text-xs">GST {school.gst_percent}%</td>
                <td className="py-2.5 px-3 font-mono font-bold text-right">{formatINR(it.amount)}</td>
              </tr>
            ))}
            {govtItems.map((it, i) => (
              <tr key={`g-${i}`} className="border-b border-ink/20 bg-info/10">
                <td className="py-2.5 px-3 font-medium">{it.description}</td>
                <td className="py-2.5 px-3 font-mono text-xs font-bold">Govt Fee (0% GST)</td>
                <td className="py-2.5 px-3 font-mono font-bold text-right">{formatINR(it.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="ml-auto max-w-xs space-y-1.5 text-sm border-t-2 border-ink pt-3">
        <div className="flex justify-between">
          <span className="text-ink/75">Tuition Subtotal</span>
          <span className="font-mono font-bold">{formatINR(invoice.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink/75">GST ({school.gst_percent}%)</span>
          <span className="font-mono font-bold">{formatINR(invoice.gst_amount)}</span>
        </div>
        {Number(invoice.govt_fees) > 0 && (
          <div className="flex justify-between">
            <span className="text-ink/75">Govt Licence Fees (No GST)</span>
            <span className="font-mono font-bold">{formatINR(invoice.govt_fees)}</span>
          </div>
        )}
        <div className="flex justify-between border-t-2 border-ink pt-1.5 text-base font-extrabold">
          <span>Total</span>
          <span className="font-mono">{formatINR(invoice.total)}</span>
        </div>
        <div className="flex justify-between text-ink/80">
          <span>Paid</span>
          <span className="font-mono font-bold">{formatINR(invoice.paid)}</span>
        </div>
        <div className="flex justify-between text-base font-extrabold">
          <span>Balance Due</span>
          <span className={`font-mono ${invoice.balance > 0 ? 'text-danger' : 'text-ink'}`}>
            {formatINR(invoice.balance)}
          </span>
        </div>
      </div>

      {showPrint && (
        <div className="flex justify-end no-print">
          <Button size="sm" variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print Invoice
          </Button>
        </div>
      )}
    </div>
  );
}
