import { CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { formatDateTime } from '../../services/format';
import spotEmpty from '../../assets/spot-empty.svg';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';

export default function NotificationsPanel() {
  const { notifications, unreadCount, markRead, markAllRead, available } = useNotifications();
  const navigate = useNavigate();

  return (
    <Card
      title="Notifications & Reminders"
      subtitle={`${unreadCount} unread`}
      accent
      action={
        unreadCount > 0 && (
          <Button size="sm" variant="primary" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </Button>
        )
      }
    >
      {notifications.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <img src={spotEmpty} alt="All caught up" className="h-24 w-28 object-contain mb-3 fg-float" />
          <p className="text-sm font-semibold text-ink/60">
            {available
              ? 'No notifications right now — all caught up.'
              : 'Notifications are not supported by the connected backend.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                n.read ? 'bg-white border-ink/10' : 'bg-primary/5 border-primary/25 shadow-sm'
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge color={n.type === 'alert' ? 'danger' : n.type === 'reminder' ? 'info' : 'accent'}>
                    {n.type}
                  </Badge>
                  <p className="font-bold text-sm">{n.title}</p>
                  {!n.read && <Badge color="warn">New</Badge>}
                </div>
                <p className="text-xs font-medium text-ink/75">{n.message}</p>
                <p className="font-mono text-[11px] text-ink/50">{formatDateTime(n.created_at)}</p>
              </div>
              <div className="flex items-center gap-2">
                {n.link && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (!n.read) markRead(n.id);
                      navigate(n.link);
                    }}
                  >
                    Open
                  </Button>
                )}
                {!n.read && (
                  <Button size="sm" variant="accent" onClick={() => markRead(n.id)}>
                    Mark Read
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
