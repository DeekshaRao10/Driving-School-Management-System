import { getDb, saveDb, mockDelay, throwApiError } from './db';

export const payrollMock = {
  async list({ month, instructor_id } = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.payroll];
    if (month) items = items.filter((p) => p.month === month);
    if (instructor_id) items = items.filter((p) => Number(p.instructor_id) === Number(instructor_id));

    const enriched = items.map((p) => {
      const inst = db.instructors.find((i) => Number(i.id) === Number(p.instructor_id));
      return {
        ...p,
        instructor_name: inst?.name || 'Instructor',
        shift: inst?.shift || '',
      };
    });
    return { items: enriched, total: enriched.length };
  },

  async getInstructorPayroll(instructorId, { month } = {}) {
    await mockDelay(120);
    const db = getDb();
    const items = db.payroll.filter(
      (p) =>
        Number(p.instructor_id) === Number(instructorId) &&
        (!month || p.month === month)
    );
    return { items, total: items.length };
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const row = db.payroll.find((p) => Number(p.id) === Number(id));
    if (!row) throwApiError(404, 'Payroll entry not found');
    Object.assign(row, payload);
    saveDb(db);
    return row;
  },
};
