import { BADGE_CLASSES, STATUS_COLOR } from '../../services/constants';
import { titleCase } from '../../services/format';

export default function Badge({ status, color, children, className = '' }) {
  const resolvedColor = color || STATUS_COLOR[status] || 'muted';
  const colorClass = BADGE_CLASSES[resolvedColor] || BADGE_CLASSES.muted;
  const label = children ?? titleCase(status || 'unknown');

  return (
    <span className={`nb-badge whitespace-nowrap ${colorClass} ${className}`}>
      {label}
    </span>
  );
}
