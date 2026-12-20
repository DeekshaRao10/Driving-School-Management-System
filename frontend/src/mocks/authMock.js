import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { calculateInvoiceTotals } from '../services/rules';

const TOKEN_KEY = 'fg_access_token';

function buildUserShape(db, user) {
  if (!user) return null;
  const learner = db.learners.find((l) => Number(l.user_id) === Number(user.id));
  const instructor = db.instructors.find((i) => Number(i.user_id) === Number(user.id));
  const profile_completed =
    user.role === 'admin'
      ? true
      : user.role === 'student'
      ? Boolean(learner)
      : Boolean(instructor);

  return {
    id: user.id,
    full_name: user.full_name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    profile_completed,
    learner_id: learner ? learner.id : null,
    instructor_id: instructor ? instructor.id : null,
    approval_status: instructor ? instructor.approval_status : null,
    rejection_reason: instructor ? instructor.rejection_reason || null : null,
  };
}

function getUserFromToken(db) {
  const token = localStorage.getItem(TOKEN_KEY) || '';
  if (!token.startsWith('fg-mock-jwt:')) {
    throwApiError(401, 'Not authenticated');
  }
  const userId = Number(token.split(':')[1]);
  const user = db.users.find((u) => Number(u.id) === userId && u.is_active !== false);
  if (!user) throwApiError(401, 'Session expired or invalid token');
  return user;
}

function notifyAdminsInstructorPending(db, user, experienceYears, instId) {
  const autoKey = `pending-inst-${instId}`;
  db.notifications = db.notifications.filter((n) => n.auto_key !== autoKey);
  db.users
    .filter((u) => u.role === 'admin')
    .forEach((admin) => {
      db.notifications.unshift({
        id: nextId(db.notifications),
        user_id: admin.id,
        auto_key: autoKey,
        type: 'alert',
        title: 'New instructor awaiting approval',
        message: `${user.full_name} submitted their professional profile (${experienceYears} yrs exp).`,
        link: '/instructors?tab=approvals',
        read: false,
        created_at: new Date().toISOString(),
      });
    });
}

export const authMock = {
  async register(payload) {
    await mockDelay();
    const db = getDb();
    if (payload.role === 'admin') {
      throwApiError(403, 'Admin registration not allowed');
    }
    const emailLower = String(payload.email || '').trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === emailLower)) {
      throwApiError(400, 'Email already registered');
    }
    const newUser = {
      id: nextId(db.users),
      full_name: payload.full_name.trim(),
      email: emailLower,
      phone: payload.phone.trim(),
      password_hash: payload.password,
      role: payload.role,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDb(db);
    return buildUserShape(db, newUser);
  },

  async login({ email, password }) {
    await mockDelay();
    const db = getDb();
    const emailLower = String(email || '').trim().toLowerCase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === emailLower && u.password_hash === password
    );
    if (!user) {
      throwApiError(401, 'Invalid email or password');
    }
    if (user.is_active === false) {
      throwApiError(403, 'Account is deactivated');
    }
    const access_token = `fg-mock-jwt:${user.id}`;
    localStorage.setItem(TOKEN_KEY, access_token);
    return {
      access_token,
      token_type: 'bearer',
      user: buildUserShape(db, user),
    };
  },

  async me() {
    await mockDelay(120);
    const db = getDb();
    const user = getUserFromToken(db);
    return buildUserShape(db, user);
  },

  async updateMe(payload) {
    await mockDelay();
    const db = getDb();
    const user = getUserFromToken(db);
    if (payload.full_name) user.full_name = payload.full_name.trim();
    if (payload.phone) user.phone = payload.phone.trim();
    const learner = db.learners.find((l) => Number(l.user_id) === Number(user.id));
    if (learner) {
      if (payload.full_name) learner.name = user.full_name;
      if (payload.phone) learner.phone = user.phone;
      if (payload.address) learner.address = payload.address;
    }
    const instructor = db.instructors.find((i) => Number(i.user_id) === Number(user.id));
    if (instructor) {
      if (payload.full_name) instructor.name = user.full_name;
      if (payload.phone) instructor.phone = user.phone;
      if (payload.address) instructor.address = payload.address;
    }
    saveDb(db);
    return buildUserShape(db, user);
  },

  async getMyLearnerProfile() {
    await mockDelay(120);
    const db = getDb();
    const user = getUserFromToken(db);
    const learner = db.learners.find((l) => Number(l.user_id) === Number(user.id));
    if (!learner) throwApiError(404, 'Learner profile not found');
    return learner;
  },

  async createLearnerProfile(payload) {
    await mockDelay();
    const db = getDb();
    const user = getUserFromToken(db);
    if (user.role !== 'student') throwApiError(403, 'Only students can create a learner profile');
    const existing = db.learners.find((l) => Number(l.user_id) === Number(user.id));
    if (existing) return existing;

    const course = db.courses.find((c) => Number(c.id) === Number(payload.course_id));
    if (!course) throwApiError(404, 'Course not found');

    const learnerId = nextId(db.learners);
    const newLearner = {
      id: learnerId,
      user_id: user.id,
      name: user.full_name,
      email: user.email,
      phone: user.phone,
      address: payload.address.trim(),
      course_id: course.id,
      status: 'active',
      created_at: new Date().toISOString(),
      pickup_required: course.vehicle_type === 'car',
      pickup_address: payload.address.trim(),
      preferred_time: '07:00',
      prefers_woman_instructor: false,
      has_learner_licence: false,
      share_token: `fg-${learnerId}-${Date.now().toString().slice(-4)}`,
    };
    db.learners.push(newLearner);

    db.licences.push({
      learner_id: learnerId,
      stage: 'enrolled',
      ll_number: '',
      ll_issue_date: null,
      ll_expiry_date: null,
      dl_eligible_from: null,
      dl_number: '',
    });

    const isWithLicence = course.name.toLowerCase().includes('licence');
    const govtFee = isWithLicence ? 200000 : 0;
    const tuitionFee = Math.max(0, course.fee - govtFee);
    const items = [{ description: `${course.name} Course Tuition Fee`, amount: tuitionFee, gst_applicable: true }];
    if (govtFee > 0) {
      items.push({ description: 'RTO Government LL + DL Official Fees (No GST)', amount: govtFee, gst_applicable: false });
    }
    const totals = calculateInvoiceTotals(items, db.settings.gst_percent);
    db.invoices.push({
      id: nextId(db.invoices),
      invoice_no: `FG-INV-2026-${String(db.invoices.length + 1).padStart(3, '0')}`,
      learner_id: learnerId,
      items,
      ...totals,
      paid: 0,
      balance: totals.total,
      issued_at: new Date().toISOString(),
    });

    db.notifications.unshift({
      id: nextId(db.notifications),
      user_id: user.id,
      type: 'info',
      title: `Welcome to ${course.name}!`,
      message: 'Your learner profile is ready. Book your first practice slot in Lessons.',
      link: '/lessons?tab=book',
      read: false,
      created_at: new Date().toISOString(),
    });

    saveDb(db);
    return newLearner;
  },

  async getMyInstructorProfile() {
    await mockDelay(120);
    const db = getDb();
    const user = getUserFromToken(db);
    const inst = db.instructors.find((i) => Number(i.user_id) === Number(user.id));
    if (!inst) throwApiError(404, 'Instructor profile not found');
    return inst;
  },

  async createInstructorProfile(payload) {
    await mockDelay();
    const db = getDb();
    const user = getUserFromToken(db);
    if (user.role !== 'instructor') throwApiError(403, 'Only instructors can create an instructor profile');
    const existing = db.instructors.find((i) => Number(i.user_id) === Number(user.id));
    if (existing) {
      Object.assign(existing, {
        gender: payload.gender,
        licence_number: payload.licence_number.trim().toUpperCase(),
        experience_years: Number(payload.experience_years),
        vehicle_types: payload.vehicle_types,
        shift: payload.shift,
        address: payload.address.trim(),
        approval_status: 'pending',
        rejection_reason: null,
      });
      notifyAdminsInstructorPending(db, user, payload.experience_years, existing.id);
      saveDb(db);
      return existing;
    }

    const newInst = {
      id: nextId(db.instructors),
      user_id: user.id,
      name: user.full_name,
      email: user.email,
      phone: user.phone,
      gender: payload.gender,
      licence_number: payload.licence_number.trim().toUpperCase(),
      experience_years: Number(payload.experience_years),
      vehicle_types: payload.vehicle_types,
      shift: payload.shift,
      address: payload.address.trim(),
      hourly_rate: db.settings.default_hourly_rate || 25000,
      status: 'available',
      approval_status: 'pending',
      rejection_reason: null,
      approved_by: null,
      approved_at: null,
    };
    db.instructors.push(newInst);

    notifyAdminsInstructorPending(db, user, payload.experience_years, newInst.id);

    saveDb(db);
    return newInst;
  },
};
