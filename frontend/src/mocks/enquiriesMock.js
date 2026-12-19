import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { calculateInvoiceTotals } from '../services/rules';

const ALLOWED_STATUSES = ['new', 'contacted', 'follow_up', 'converted', 'closed'];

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
          (e.course_interest || '').toLowerCase().includes(q) ||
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
      (e) => e.phone === payload.phone && e.status !== 'closed'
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

  async updateStatus(id, payload = {}) {
    await mockDelay();
    const db = getDb();
    const enq = db.enquiries.find((e) => Number(e.id) === Number(id));
    if (!enq) throwApiError(404, 'Enquiry not found');

    const { status, course_id, initial_password } = payload;
    if (!ALLOWED_STATUSES.includes(status)) {
      throwApiError(422, `Invalid status: ${status}`);
    }

    if (status !== 'converted') {
      enq.status = status;
      saveDb(db);
      return enq;
    }

    if (!enq.email || !String(enq.email).trim()) {
      throwApiError(400, 'Enquiry must have an email address before conversion');
    }
    const course = db.courses.find((c) => Number(c.id) === Number(course_id));
    if (!course) {
      throwApiError(400, 'Please choose a valid course for conversion');
    }
    if (initial_password && String(initial_password).length < 8) {
      throwApiError(422, 'Initial password must be at least 8 characters');
    }

    const emailLower = enq.email.trim().toLowerCase();
    const existingUser = db.users.find((u) => u.email.toLowerCase() === emailLower);
    if (existingUser) {
      throwApiError(400, `User with email ${enq.email} already exists`);
    }

    const temporary_password =
      initial_password || `Fg${Math.random().toString(36).slice(-6)}!9`;
    const userId = nextId(db.users);
    db.users.push({
      id: userId,
      full_name: enq.name,
      email: emailLower,
      phone: enq.phone,
      password_hash: temporary_password,
      role: 'student',
      is_active: true,
      created_at: new Date().toISOString(),
    });

    const learnerId = nextId(db.learners);
    db.learners.unshift({
      id: learnerId,
      user_id: userId,
      name: enq.name,
      email: emailLower,
      phone: enq.phone,
      address: enq.pickup_location || 'Pune',
      course_id: course.id,
      status: 'active',
      created_at: new Date().toISOString(),
      enquiry_id: enq.id,
      share_token: `fg-${learnerId}-${Date.now().toString().slice(-4)}`,
    });

    db.licences.push({
      learner_id: learnerId,
      stage: 'enrolled',
      ll_number: null,
      ll_issue_date: null,
      ll_expiry_date: null,
      dl_eligible_from: null,
      dl_number: null,
    });

    const totals = calculateInvoiceTotals(
      [{ description: `${course.name} Course Fee`, amount: course.fee, gst_applicable: true }],
      db.settings?.gst_percent ?? 18
    );
    db.invoices.unshift({
      id: nextId(db.invoices),
      invoice_no: `FG-INV-${Date.now().toString().slice(-5)}`,
      learner_id: learnerId,
      items: [{ description: `${course.name} Course Fee`, amount: course.fee, gst_applicable: true }],
      ...totals,
      paid: 0,
      balance: totals.total,
      issued_at: new Date().toISOString(),
    });

    enq.status = 'converted';
    enq.course_id = course.id;
    enq.converted_learner_id = learnerId;
    saveDb(db);

    return {
      ...enq,
      learner_id: learnerId,
      temporary_password,
    };
  },

  async remove(id) {
    await mockDelay();
    const db = getDb();
    db.enquiries = db.enquiries.filter((e) => Number(e.id) !== Number(id));
    saveDb(db);
    return { ok: true };
  },
};
