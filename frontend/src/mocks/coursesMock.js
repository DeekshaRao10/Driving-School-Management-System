import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';

export const coursesMock = {
  async list() {
    await mockDelay(150);
    const db = getDb();
    const items = db.courses.map((c) => ({
      ...c,
      enrolled_count: db.learners.filter((l) => Number(l.course_id) === Number(c.id) && l.status === 'active').length,
    }));
    return { items, total: items.length };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    const course = { id: nextId(db.courses), ...payload };
    db.courses.push(course);
    saveDb(db);
    return course;
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const idx = db.courses.findIndex((c) => Number(c.id) === Number(id));
    if (idx === -1) throwApiError(404, 'Course not found');
    db.courses[idx] = { ...db.courses[idx], ...payload };
    saveDb(db);
    return db.courses[idx];
  },
};
