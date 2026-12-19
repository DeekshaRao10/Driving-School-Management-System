import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationsApi, USE_MOCKS } from '../services/api';
import useAuth from '../hooks/useAuth';

const NotificationContext = createContext({
  notifications: [],
  unreadCount: 0,
  loading: false,
  available: false,
  refresh: () => {},
  markRead: () => {},
  markAllRead: () => {},
});

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id;
  const available = USE_MOCKS;
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!available) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    if (!isAuthenticated || !userId) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    setLoading(true);
    try {
      const res = await notificationsApi.list(userId);
      setNotifications(res.items || []);
      setUnreadCount(res.unread ?? (res.items || []).filter((n) => !n.read).length);
    } finally {
      setLoading(false);
    }
  }, [available, isAuthenticated, userId]);

  useEffect(() => {
    let active = true;
    if (!available || !isAuthenticated || !userId) return undefined;
    notificationsApi
      .list(userId)
      .then((res) => {
        if (!active) return;
        setNotifications(res.items || []);
        setUnreadCount(res.unread ?? (res.items || []).filter((n) => !n.read).length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [available, isAuthenticated, userId]);

  const markRead = useCallback(async (id) => {
    await notificationsApi.markRead(id);
    setNotifications((prev) =>
      prev.map((n) => (Number(n.id) === Number(id) ? { ...n, read: true } : n))
    );
    setUnreadCount((c) => Math.max(0, c - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    if (!userId) return;
    await notificationsApi.markAllRead(userId);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  }, [userId]);

  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, loading, available, refresh, markRead, markAllRead }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  return useContext(NotificationContext);
}
