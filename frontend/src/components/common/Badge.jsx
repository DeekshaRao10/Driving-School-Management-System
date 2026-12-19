import { STATUS_COLOR } from '../../services/constants';
import { titleCase } from '../../services/format';

const DOT_COLOR = {
  accent: 'bg-accent',
  info: 'bg-info',
  warn: 'bg-warn',
  danger: 'bg-danger',
  lilac: 'bg-lilac',
  primary: 'bg-primary',
  muted: 'bg-ink/40',
};

const SOFT_BADGE = {
  accent: 'bg-accent/10 text-accent border-accent/25',
  info: 'bg-info/10 text-info border-info/25',
  warn: 'bg-warn/12 text-warn border-warn/30',
  danger: 'bg-danger/10 text-danger border-danger/25',
  lilac: 'bg-lilac/10 text-lilac border-lilac/25',
  primary: 'bg-blush text-primary border-primary/25',
  muted: 'bg-muted text-ink/70 border-ink/12',
};

export default function Badge({ status, color, children, className = '' }) {
  const resolvedColor = color || STATUS_COLOR[status] || 'muted';
  const colorClass = SOFT_BADGE[resolvedColor] || SOFT_BADGE.muted;
  const dotClass = DOT_COLOR[resolvedColor] || DOT_COLOR.muted;
  const label = children ?? titleCase(status || 'unknown');

  return (
    <span className={`nb-badge gap-1.5 whitespace-nowrap ${colorClass} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {label}
    </span>
  );
}
