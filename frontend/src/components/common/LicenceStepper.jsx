import { LICENCE_STAGES } from '../../services/constants';
import { getLlStatus } from '../../services/rules';
import { formatDate } from '../../services/format';
import Stepper from './Stepper';
import Badge from './Badge';

export default function LicenceStepper({ licence }) {
  if (!licence) return null;
  const stageIdx = LICENCE_STAGES.findIndex((s) => s.key === licence.stage);
  const ll = getLlStatus(licence);

  return (
    <div className="space-y-4">
      {stageIdx >= 0 ? (
        <Stepper
          steps={LICENCE_STAGES.slice(0, 7).map((s) => s.label)}
          currentStep={Math.min(6, stageIdx)}
        />
      ) : (
        <p className="text-sm text-ink/60">
          The backend status is <Badge status={licence.stage} /> and does not map to the legacy licence-stage workflow.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
          <p className="text-[11px] font-bold uppercase text-ink/50">Current Stage</p>
          <div className="mt-1">
            <Badge status={licence.stage} />
          </div>
        </div>
        <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
          <p className="text-[11px] font-bold uppercase text-ink/50">LL Number</p>
          <p className="font-mono text-sm font-extrabold mt-1">{licence.ll_number || 'Not issued'}</p>
        </div>
        <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
          <p className="text-[11px] font-bold uppercase text-ink/50">DL Eligible From</p>
          <p className="font-mono text-sm font-extrabold mt-1">
            {ll.dlEligibleFrom ? formatDate(ll.dlEligibleFrom) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-ink/10 bg-paper p-3.5">
          <p className="text-[11px] font-bold uppercase text-ink/50">LL Expiry</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-sm font-extrabold">
              {ll.llExpiryDate ? formatDate(ll.llExpiryDate) : '—'}
            </span>
            {ll.alertLevel === 'expired' && <Badge color="danger">EXPIRED</Badge>}
            {['critical', 'warn', 'due_soon'].includes(ll.alertLevel) && (
              <Badge color="warn">{ll.daysToExpiry}d left</Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
