import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import spotCar from '../../assets/spot-car.svg';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';

export default function AlertList({ alerts = [], title = 'Today Needs Attention' }) {
  const navigate = useNavigate();

  return (
    <Card
      title={title}
      subtitle={alerts.length ? `${alerts.length} actionable items` : 'All operations smooth'}
      accent
    >
      {alerts.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <img src={spotCar} alt="All clear" className="h-16 w-16 object-contain mb-2 fg-float" />
          <p className="text-sm font-semibold text-ink/60">All clear on the road today — no urgent issues.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-3.5"
            >
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-danger/10 text-danger">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold">{al.title}</p>
                    <Badge color={al.severity || 'warn'}>{al.tag || 'Attention'}</Badge>
                  </div>
                  <p className="text-xs font-medium text-ink/65 mt-0.5">{al.message}</p>
                </div>
              </div>
              {al.actionLabel && (
                <Button
                  size="sm"
                  variant={al.severity === 'danger' ? 'danger' : 'primary'}
                  onClick={() => (al.onAction ? al.onAction() : navigate(al.to))}
                >
                  {al.actionLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
