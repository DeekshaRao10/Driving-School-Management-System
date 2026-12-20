import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { todayISO } from '../services/format';

export const instructorsMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.instructors];
    if (params.approval_status) {
      items = items.filter((i) => i.approval_status === params.approval_status);
    } else if (!params.include_all) {
      items = items.filter((i) => i.approval_status === 'approved');
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter((i) => i.name.toLowerCase().includes(q) || i.phone.includes(q));
    }
    const today = todayISO();
    const enriched = items.map((inst) => ({
      ...inst,
      lessons_today: db.lessons.filter(
        (l) => Number(l.instructor_id) === Number(inst.id) && l.lesson_date === today && l.status !== 'cancelled'
      ).length,
      on_leave_today: db.instructor_leaves.some(
        (lv) => Number(lv.instructor_id) === Number(inst.id) && lv.status !== 'rejected' && today >= lv.start_date && today <= lv.end_date
      ),
    }));
    return { items: enriched, total: enriched.length };
  },

  async get(id) {
    await mockDelay();
    const db = getDb();
    const inst = db.instructors.find((i) => Number(i.id) === Number(id));
    if (!inst) throwApiError(404, 'Instructor not found');
    const leaves = db.instructor_leaves.filter((lv) => Number(lv.instructor_id) === Number(inst.id));
    return { ...inst, leaves };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    const inst = {
      id: nextId(db.instructors),
      user_id: null,
      status: 'available',
      approval_status: 'approved',
      hourly_rate: db.settings.default_hourly_rate || 25000,
      ...payload,
    };
    db.instructors.push(inst);
    saveDb(db);
    return inst;
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const idx = db.instructors.findIndex((i) => Number(i.id) === Number(id));
    if (idx === -1) throwApiError(404, 'Instructor not found');
    db.instructors[idx] = { ...db.instructors[idx], ...payload };
    saveDb(db);
    return db.instructors[idx];
  },

  async approve(id) {
    await mockDelay();
    const db = getDb();
    const inst = db.instructors.find((i) => Number(i.id) === Number(id));
    if (!inst) throwApiError(404, 'Instructor not found');
    inst.approval_status = 'approved';
    inst.rejection_reason = null;
    inst.approved_at = new Date().toISOString();
    db.notifications.forEach((n) => {
      if (n.auto_key === `pending-inst-${inst.id}`) n.read = true;
    });
    if (inst.user_id) {
      db.notifications.unshift({
        id: nextId(db.notifications),
        user_id: inst.user_id,
        type: 'info',
        title: 'Instructor profile approved!',
        message: 'Welcome to FirstGear! You can now view your assigned lessons and schedule.',
        link: '/dashboard',
        read: false,
        created_at: new Date().toISOString(),
      });
    }
    saveDb(db);
    return inst;
  },

  async reject(id, reason) {
    await mockDelay();
    const db = getDb();
    if (!reason || !reason.trim()) throwApiError(422, 'Rejection reason is required');
    const inst = db.instructors.find((i) => Number(i.id) === Number(id));
    if (!inst) throwApiError(404, 'Instructor not found');
    inst.approval_status = 'rejected';
    inst.rejection_reason = reason.trim();
    db.notifications.forEach((n) => {
      if (n.auto_key === `pending-inst-${inst.id}`) n.read = true;
    });
    if (inst.user_id) {
      db.notifications.unshift({
        id: nextId(db.notifications),
        user_id: inst.user_id,
        type: 'alert',
        title: 'Instructor profile needs updates',
        message: `Reason: ${reason.trim()}`,
        link: '/pending-approval',
        read: false,
        created_at: new Date().toISOString(),
      });
    }
    saveDb(db);
    return inst;
  },

  async getLeaves(id) {
    await mockDelay(120);
    const db = getDb();
    const items = db.instructor_leaves.filter((lv) => Number(lv.instructor_id) === Number(id));
    return { items, total: items.length };
  },

  async addLeave(id, payload) {
    await mockDelay();
    const db = getDb();
    const leave = {
      id: nextId(db.instructor_leaves),
      instructor_id: Number(id),
      start_date: payload.start_date,
      end_date: payload.end_date || payload.start_date,
      reason: payload.reason || 'Personal leave',
      status: payload.status || 'approved',
      created_at: new Date().toISOString(),
    };
    db.instructor_leaves.unshift(leave);
    saveDb(db);
    return leave;
  },
};
