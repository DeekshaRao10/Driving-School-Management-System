import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';

const HOME_INCLUSIONS = {
  1: ['Scooter provided for all lessons', 'Road signs & traffic rules class'],
  2: ['Home pick-up in Pune', 'Dual-control car & theory classes', '4 simulator sessions'],
  3: [
    'Everything in Car Learner',
    'Learner & permanent licence form help',
    'RTO driving test booking',
    'School car on test day',
  ],
  4: ['60-min focused driving session', 'For licence holders regaining confidence'],
};

export const publicMock = {
  async getInfo() {
    await mockDelay(250);
    const db = getDb();
    const cars = db.vehicles.filter((v) => v.vehicle_type === 'car').length || 12;
    const scooters = db.vehicles.filter((v) => v.vehicle_type === 'scooter').length || 6;
    const instructors =
      db.instructors.filter((i) => !i.approval_status || i.approval_status === 'approved').length || 10;
    const courses = db.courses.length || 4;
    const hrs = db.settings?.operating_hours || { start: '06:00', end: '20:00' };

    return {
      cars,
      scooters,
      instructors,
      courses,
      lesson_hours: `${hrs.start}–${hrs.end}`,
    };
  },

  async getCourses() {
    await mockDelay(250);
    const db = getDb();
    const items = db.courses.map((c) => ({
      id: c.id,
      name: c.name,
      fee: c.fee,
      total_lessons: c.total_lessons,
      lesson_duration: c.lesson_duration,
      vehicle_type: c.vehicle_type,
      inclusions: HOME_INCLUSIONS[c.id] || c.inclusions || [],
    }));
    return { items, total: items.length };
  },

  async createEnquiry(payload) {
    await mockDelay(300);
    const db = getDb();
    const dup = db.enquiries.find(
      (e) => e.phone === payload.phone && e.status !== 'lost'
    );
    if (dup) {
      throwApiError(409, "We already have your enquiry. We'll call you soon.");
    }

    const createdAt = new Date().toISOString();
    const item = {
      id: nextId(db.enquiries),
      name: payload.name,
      phone: payload.phone,
      email: payload.email || '',
      source: 'website',
      vehicle_interest: payload.vehicle_interest,
      course_id: payload.course_id || null,
      has_learner_licence: Boolean(payload.has_learner_licence),
      wants_trial: Boolean(payload.wants_trial),
      preferred_time: payload.preferred_time || 'morning',
      pickup_location: payload.pickup_location || '',
      notes: payload.notes || '',
      status: payload.wants_trial ? 'trial_booked' : 'new',
      follow_up_date: createdAt.slice(0, 10),
      created_at: createdAt,
    };

    db.enquiries.unshift(item);
    saveDb(db);

    return {
      id: item.id,
      status: 'new',
      created_at: item.created_at,
    };
  },
};
