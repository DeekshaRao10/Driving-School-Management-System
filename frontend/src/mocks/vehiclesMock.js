import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { getExpiryAlertLevel } from '../services/rules';
import { timesOverlap } from '../services/scheduling';

export const vehiclesMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.vehicles];
    if (params.vehicle_type) {
      items = items.filter((v) => v.vehicle_type === params.vehicle_type);
    }
    if (params.status) {
      items = items.filter((v) => v.status === params.status);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (v) => v.vehicle_number.toLowerCase().includes(q) || v.model.toLowerCase().includes(q)
      );
    }

    const enriched = items.map((v) => {
      const docs = db.vehicle_documents.filter((d) => Number(d.vehicle_id) === Number(v.id));
      const services = db.vehicle_services
        .filter((s) => Number(s.vehicle_id) === Number(v.id))
        .sort((a, b) => b.service_date.localeCompare(a.service_date));
      const paperStatus = docs.map((d) => ({
        ...d,
        alert: getExpiryAlertLevel(d.expiry_date),
      }));
      return {
        ...v,
        papers: paperStatus,
        next_service: services[0]?.next_due_date || null,
      };
    });

    return { items: enriched, total: enriched.length };
  },

  async get(id) {
    await mockDelay();
    const db = getDb();
    const v = db.vehicles.find((x) => Number(x.id) === Number(id));
    if (!v) throwApiError(404, 'Vehicle not found');
    const documents = db.vehicle_documents.filter((d) => Number(d.vehicle_id) === Number(v.id));
    const services = db.vehicle_services.filter((s) => Number(s.vehicle_id) === Number(v.id));
    const fuel_logs = db.fuel_logs.filter((f) => Number(f.vehicle_id) === Number(v.id));
    const breakdowns = db.breakdowns.filter((b) => Number(b.vehicle_id) === Number(v.id));
    const fines = db.fines.filter((f) => Number(f.vehicle_id) === Number(v.id));
    return { ...v, documents, services, fuel_logs, breakdowns, fines };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    const v = { id: nextId(db.vehicles), status: 'available', ...payload };
    db.vehicles.push(v);
    saveDb(db);
    return v;
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const idx = db.vehicles.findIndex((v) => Number(v.id) === Number(id));
    if (idx === -1) throwApiError(404, 'Vehicle not found');
    db.vehicles[idx] = { ...db.vehicles[idx], ...payload };
    saveDb(db);
    return db.vehicles[idx];
  },

  async getDocuments(id) {
    await mockDelay(100);
    const db = getDb();
    return { items: db.vehicle_documents.filter((d) => Number(d.vehicle_id) === Number(id)) };
  },

  async addDocument(id, payload) {
    await mockDelay();
    const db = getDb();
    const existing = db.vehicle_documents.find(
      (d) => Number(d.vehicle_id) === Number(id) && d.doc_type === payload.doc_type
    );
    if (existing) {
      Object.assign(existing, payload);
      saveDb(db);
      return existing;
    }
    const doc = { id: nextId(db.vehicle_documents), vehicle_id: Number(id), ...payload };
    db.vehicle_documents.push(doc);
    saveDb(db);
    return doc;
  },

  async getServices(id) {
    await mockDelay(100);
    const db = getDb();
    return { items: db.vehicle_services.filter((s) => Number(s.vehicle_id) === Number(id)) };
  },

  async addService(id, payload) {
    await mockDelay();
    const db = getDb();
    const svc = { id: nextId(db.vehicle_services), vehicle_id: Number(id), ...payload };
    db.vehicle_services.unshift(svc);
    saveDb(db);
    return svc;
  },

  async getFuelLogs(id) {
    await mockDelay(100);
    const db = getDb();
    return { items: db.fuel_logs.filter((f) => Number(f.vehicle_id) === Number(id)) };
  },

  async addFuelLog(id, payload) {
    await mockDelay();
    const db = getDb();
    const log = { id: nextId(db.fuel_logs), vehicle_id: Number(id), ...payload };
    db.fuel_logs.unshift(log);
    const v = db.vehicles.find((x) => Number(x.id) === Number(id));
    if (v && Number(payload.odometer_km) > Number(v.odometer_km || 0)) {
      v.odometer_km = Number(payload.odometer_km);
    }
    saveDb(db);
    return log;
  },

  async listBreakdowns() {
    await mockDelay(120);
    const db = getDb();
    const items = db.breakdowns.map((b) => {
      const v = db.vehicles.find((x) => Number(x.id) === Number(b.vehicle_id));
      return {
        ...b,
        vehicle_number: v?.vehicle_number || '',
        vehicle_type: v?.vehicle_type || 'car',
        model: v?.model || '',
      };
    });
    return { items, total: items.length };
  },

  async reportBreakdown(payload) {
    await mockDelay();
    const db = getDb();
    const v = db.vehicles.find((x) => Number(x.id) === Number(payload.vehicle_id));
    if (!v) throwApiError(404, 'Vehicle not found');
    v.status = 'breakdown';

    const today = new Date().toISOString().slice(0, 10);
    const affected = db.lessons.filter(
      (l) => Number(l.vehicle_id) === Number(v.id) && l.status === 'scheduled' && l.lesson_date >= today
    );

    const bd = {
      id: nextId(db.breakdowns),
      vehicle_id: v.id,
      reported_by: payload.reported_by || 'Staff',
      reported_at: new Date().toISOString(),
      description: payload.description,
      status: 'open',
      repair_cost: 0,
      affected_lesson_ids: affected.map((l) => l.id),
    };
    db.breakdowns.unshift(bd);

    db.users
      .filter((u) => u.role === 'admin')
      .forEach((admin) => {
        db.notifications.unshift({
          id: nextId(db.notifications),
          user_id: admin.id,
          type: 'alert',
          title: `URGENT: Breakdown on ${v.vehicle_number}`,
          message: `${payload.description} (${affected.length} scheduled lessons affected)`,
          link: '/vehicles?tab=breakdowns',
          read: false,
          created_at: new Date().toISOString(),
        });
      });

    saveDb(db);
    return bd;
  },

  async updateBreakdown(id, payload) {
    await mockDelay();
    const db = getDb();
    const bd = db.breakdowns.find((b) => Number(b.id) === Number(id));
    if (!bd) throwApiError(404, 'Breakdown record not found');
    Object.assign(bd, payload);
    if (payload.status === 'resolved') {
      const v = db.vehicles.find((x) => Number(x.id) === Number(bd.vehicle_id));
      if (v) v.status = 'available';
    }
    saveDb(db);
    return bd;
  },

  async reassignBreakdown(breakdownId, assignments = []) {
    await mockDelay();
    const db = getDb();
    const bd = db.breakdowns.find((b) => Number(b.id) === Number(breakdownId));
    if (!bd) throwApiError(404, 'Breakdown not found');

    for (const item of assignments) {
      const lesson = db.lessons.find((l) => Number(l.id) === Number(item.lesson_id));
      if (lesson && item.new_vehicle_id) {
        lesson.vehicle_id = Number(item.new_vehicle_id);
        if (item.new_instructor_id) lesson.instructor_id = Number(item.new_instructor_id);
        const learner = db.learners.find((l) => Number(l.id) === Number(lesson.learner_id));
        const newVeh = db.vehicles.find((v) => Number(v.id) === Number(item.new_vehicle_id));
        if (learner?.user_id) {
          db.notifications.unshift({
            id: nextId(db.notifications),
            user_id: learner.user_id,
            type: 'info',
            title: 'Vehicle updated for your lesson',
            message: `Your ${lesson.lesson_date} ${lesson.start_time} lesson has been moved to ${newVeh?.vehicle_number}.`,
            link: '/lessons',
            read: false,
            created_at: new Date().toISOString(),
          });
        }
      }
    }
    bd.affected_lesson_ids = [];
    saveDb(db);
    return bd;
  },

  async listFines() {
    await mockDelay(120);
    const db = getDb();
    const items = db.fines.map((f) => {
      const v = db.vehicles.find((x) => Number(x.id) === Number(f.vehicle_id));
      const inst = db.instructors.find((i) => Number(i.id) === Number(f.instructor_id));
      const learner = db.learners.find((l) => Number(l.id) === Number(f.learner_id));
      return {
        ...f,
        vehicle_number: v?.vehicle_number || '',
        instructor_name: inst?.name || 'Unmatched',
        learner_name: learner?.name || 'Unmatched',
      };
    });
    return { items, total: items.length };
  },

  async createFine(payload) {
    await mockDelay();
    const db = getDb();
    // Auto-match lesson running at fine_date + fine_time on that vehicle
    const matchedLesson = db.lessons.find(
      (l) =>
        Number(l.vehicle_id) === Number(payload.vehicle_id) &&
        l.lesson_date === payload.fine_date &&
        l.status !== 'cancelled' &&
        timesOverlap(payload.fine_time, payload.fine_time, l.start_time, l.end_time)
    ) || db.lessons.find(
      (l) =>
        Number(l.vehicle_id) === Number(payload.vehicle_id) &&
        l.lesson_date === payload.fine_date &&
        l.status !== 'cancelled' &&
        payload.fine_time >= l.start_time &&
        payload.fine_time <= l.end_time
    );

    const fine = {
      id: nextId(db.fines),
      vehicle_id: Number(payload.vehicle_id),
      offence: payload.offence,
      fine_date: payload.fine_date,
      fine_time: payload.fine_time,
      amount: Number(payload.amount),
      challan_no: payload.challan_no,
      lesson_id: payload.lesson_id ?? matchedLesson?.id ?? null,
      instructor_id: payload.instructor_id ?? matchedLesson?.instructor_id ?? null,
      learner_id: payload.learner_id ?? matchedLesson?.learner_id ?? null,
      status: 'unpaid',
    };
    db.fines.unshift(fine);
    saveDb(db);
    return fine;
  },

  async updateFine(id, payload) {
    await mockDelay();
    const db = getDb();
    const fine = db.fines.find((f) => Number(f.id) === Number(id));
    if (!fine) throwApiError(404, 'Fine not found');
    Object.assign(fine, payload);
    saveDb(db);
    return fine;
  },
};
