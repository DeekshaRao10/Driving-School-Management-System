import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { formatDateTime } from '../../services/format';

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead, available } = useNotifications();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const recent = notifications.slice(0, 6);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={available
          ? `Notifications (${unreadCount} unread)`
          : 'Notifications unavailable'}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white shadow-sm hover:bg-muted/60 transition-colors cursor-pointer"
      >
        <Bell className="h-5 w-5 text-ink/80" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-extrabold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-ink/10 bg-card shadow-[0_18px_40px_-12px_rgba(24,24,27,0.18)] overflow-hidden z-40">
          <div className="flex items-center justify-between border-b border-ink/10 bg-paper px-4 py-3">
            <span className="font-display text-sm font-extrabold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-ink/10">
            {recent.length === 0 ? (
              <p className="p-4 text-center text-sm text-ink/55">
                {available
                  ? 'All caught up!'
                  : 'Notifications are not supported by the connected backend.'}
              </p>
            ) : (
              recent.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.read) markRead(n.id);
                    setOpen(false);
                    if (n.link) navigate(n.link);
                  }}
                  className={`w-full text-left p-3.5 hover:bg-muted/50 transition-colors cursor-pointer ${
                    !n.read ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold leading-snug">{n.title}</p>
                    {!n.read && (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary mt-1" />
                    )}
                  </div>
                  <p className="text-xs text-ink/70 mt-1">{n.message}</p>
                  <p className="font-mono text-[10px] text-ink/45 mt-1">
                    {formatDateTime(n.created_at)}
                  </p>
                </button>
              ))
            )}
          </div>
          <div className="border-t border-ink/10 bg-paper px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/dashboard?tab=notifications');
              }}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
