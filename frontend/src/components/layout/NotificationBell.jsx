import { useState, useRef, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { formatDateTime } from '../../services/format';

export default function NotificationBell() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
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
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border-[2.5px] border-ink bg-white shadow-[3px_3px_0_0_#000] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_0_#000] cursor-pointer"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 inline-flex min-w-[20px] h-5 items-center justify-center rounded-full border-2 border-ink bg-danger px-1 font-mono text-[10px] font-extrabold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-md border-[3px] border-ink bg-card shadow-[6px_6px_0_0_#000] z-40">
          <div className="flex items-center justify-between border-b-[3px] border-ink bg-primary px-4 py-2.5">
            <span className="font-display text-sm font-extrabold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-bold hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto divide-y-2 divide-ink/15">
            {recent.length === 0 ? (
              <p className="p-4 text-center text-sm text-ink/60">All caught up!</p>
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
                  className={`w-full text-left p-3.5 hover:bg-muted/70 transition-colors cursor-pointer ${
                    !n.read ? 'bg-primary/15' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold leading-snug">{n.title}</p>
                    {!n.read && (
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-ink bg-danger mt-1" />
                    )}
                  </div>
                  <p className="text-xs text-ink/75 mt-1">{n.message}</p>
                  <p className="font-mono text-[10px] text-ink/50 mt-1">
                    {formatDateTime(n.created_at)}
                  </p>
                </button>
              ))
            )}
          </div>
          <div className="border-t-[3px] border-ink bg-muted px-4 py-2 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/dashboard?tab=notifications');
              }}
              className="text-xs font-extrabold uppercase hover:underline cursor-pointer"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
