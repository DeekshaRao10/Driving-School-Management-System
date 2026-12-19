import { AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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
        <p className="text-sm font-bold text-ink/60 py-4">No urgent issues right now.</p>
      ) : (
        <div className="space-y-3">
          {alerts.map((al) => (
            <div
              key={al.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border-[2.5px] border-ink bg-paper p-3"
            >
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <AlertTriangle className="h-4 w-4 shrink-0 text-danger mt-0.5" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-extrabold">{al.title}</p>
                    <Badge color={al.severity || 'warn'}>{al.tag || 'Attention'}</Badge>
                  </div>
                  <p className="text-xs font-medium text-ink/75 mt-0.5">{al.message}</p>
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
