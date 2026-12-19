import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';

export const enquiriesMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.enquiries].sort((a, b) => b.id - a.id);
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.phone.includes(q) ||
          (e.pickup_location || '').toLowerCase().includes(q)
      );
    }
    if (params.status) {
      items = items.filter((e) => e.status === params.status);
    }
    if (params.source) {
      items = items.filter((e) => e.source === params.source);
    }
    return { items, total: items.length };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    const dup = db.enquiries.find(
      (e) => e.phone === payload.phone && e.status !== 'lost'
    );
    if (dup && !payload.allow_duplicate) {
      throwApiError(400, `Enquiry already exists for ${payload.phone} (${dup.name})`);
    }
    const item = {
      id: nextId(db.enquiries),
      ...payload,
      status: payload.status || 'new',
      created_at: new Date().toISOString(),
    };
    db.enquiries.unshift(item);
    saveDb(db);
    return item;
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const idx = db.enquiries.findIndex((e) => Number(e.id) === Number(id));
    if (idx === -1) throwApiError(404, 'Enquiry not found');
    db.enquiries[idx] = { ...db.enquiries[idx], ...payload };
    saveDb(db);
    return db.enquiries[idx];
  },

  async remove(id) {
    await mockDelay();
    const db = getDb();
    db.enquiries = db.enquiries.filter((e) => Number(e.id) !== Number(id));
    saveDb(db);
    return { ok: true };
  },

  async convert(id, learnerId = null) {
    await mockDelay();
    const db = getDb();
    const enq = db.enquiries.find((e) => Number(e.id) === Number(id));
    if (!enq) throwApiError(404, 'Enquiry not found');
    enq.status = 'converted';
    enq.converted_learner_id = learnerId;
    saveDb(db);
    return enq;
  },
};
