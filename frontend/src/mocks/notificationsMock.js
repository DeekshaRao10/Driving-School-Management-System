import { getDb, saveDb, nextId, mockDelay } from './db';
import { todayISO, addDaysISO } from '../services/format';
import { getLlStatus, getExpiryAlertLevel } from '../services/rules';

function generateAutoAlerts(db, userId) {
  const today = todayISO();
  const tomorrow = addDaysISO(today, 1);
  const user = db.users.find((u) => Number(u.id) === Number(userId));
  if (!user) return;

  const existingKeys = new Set(db.notifications.filter((n) => Number(n.user_id) === Number(userId)).map((n) => n.auto_key).filter(Boolean));
  let changed = false;

  const pushOnce = (autoKey, notif) => {
    if (existingKeys.has(autoKey)) return;
    existingKeys.add(autoKey);
    db.notifications.unshift({
      id: nextId(db.notifications),
      user_id: user.id,
      auto_key: autoKey,
      read: false,
      created_at: new Date().toISOString(),
      ...notif,
    });
    changed = true;
  };

  if (user.role === 'admin') {
    // Pending instructor approval alerts
    db.instructors
      .filter((inst) => inst.approval_status === 'pending')
      .forEach((inst) => {
        pushOnce(`pending-inst-${inst.id}`, {
          type: 'alert',
          title: 'New instructor awaiting approval',
          message: `${inst.name} submitted their professional profile (${inst.experience_years ?? 0} yrs exp).`,
          link: '/instructors?tab=approvals',
        });
      });

    // LL expiry alerts <= 30 days
    db.licences.forEach((lic) => {
      const st = getLlStatus(lic, today);
      if (['expired', 'critical', 'warn', 'due_soon'].includes(st.alertLevel)) {
        const learner = db.learners.find((l) => Number(l.id) === Number(lic.learner_id));
        pushOnce(`ll-${lic.learner_id}-${today}`, {
          type: 'alert',
          title: st.alertLevel === 'expired' ? `LL EXPIRED: ${learner?.name}` : `LL expiring soon: ${learner?.name}`,
          message: st.alertLevel === 'expired' ? `LL ${lic.ll_number} expired on ${st.llExpiryDate}.` : `LL ${lic.ll_number} expires in ${st.daysToExpiry} days.`,
          link: `/learners/${lic.learner_id}?tab=licence`,
        });
      }
    });

    // Vehicle papers <= 30 days
    db.vehicle_documents.forEach((doc) => {
      const exp = getExpiryAlertLevel(doc.expiry_date, today);
      if (['expired', 'critical', 'warn', 'due_soon'].includes(exp.level)) {
        const v = db.vehicles.find((x) => Number(x.id) === Number(doc.vehicle_id));
        pushOnce(`vdoc-${doc.id}-${today}`, {
          type: 'alert',
          title: `${doc.doc_type.toUpperCase()} expiring: ${v?.vehicle_number}`,
          message: exp.daysLeft < 0 ? 'Expired — renew immediately' : `Expires in ${exp.daysLeft} days (${doc.expiry_date}).`,
          link: `/vehicles/${doc.vehicle_id}`,
        });
      }
    });
  }

  // Day-before lesson reminders
  db.lessons
    .filter((l) => l.lesson_date === tomorrow && l.status === 'scheduled')
    .forEach((l) => {
      const learner = db.learners.find((x) => Number(x.id) === Number(l.learner_id));
      const inst = db.instructors.find((x) => Number(x.id) === Number(l.instructor_id));
      if (user.role === 'student' && learner?.user_id === user.id) {
        pushOnce(`rem-s-${l.id}`, {
          type: 'reminder',
          title: `Lesson tomorrow at ${l.start_time}`,
          message: `Instructor ${inst?.name || ''} will meet you at ${l.pickup_address || 'school'}.`,
          link: '/lessons',
        });
      }
      if (user.role === 'instructor' && inst?.user_id === user.id) {
        pushOnce(`rem-i-${l.id}`, {
          type: 'reminder',
          title: `Tomorrow ${l.start_time}: ${learner?.name}`,
          message: `Pickup: ${l.pickup_address || 'Kothrud stand'}.`,
          link: '/lessons',
        });
      }
    });

  if (changed) saveDb(db);
}

export const notificationsMock = {
  async list(userId) {
    await mockDelay(120);
    const db = getDb();
    if (userId) generateAutoAlerts(db, userId);
    const items = db.notifications
      .filter((n) => !userId || Number(n.user_id) === Number(userId))
      .sort((a, b) => {
        const readDiff = Number(Boolean(a.read)) - Number(Boolean(b.read));
        if (readDiff !== 0) return readDiff;
        const aPending = String(a.auto_key || '').startsWith('pending-inst-') ? 0 : 1;
        const bPending = String(b.auto_key || '').startsWith('pending-inst-') ? 0 : 1;
        if (aPending !== bPending) return aPending - bPending;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    const unread = items.filter((n) => !n.read).length;
    return { items, total: items.length, unread };
  },

  async markRead(id) {
    await mockDelay(80);
    const db = getDb();
    const n = db.notifications.find((x) => Number(x.id) === Number(id));
    if (n) n.read = true;
    saveDb(db);
    return n;
  },

  async markAllRead(userId) {
    await mockDelay(100);
    const db = getDb();
    db.notifications.forEach((n) => {
      if (!userId || Number(n.user_id) === Number(userId)) n.read = true;
    });
    saveDb(db);
    return { ok: true };
  },
};
