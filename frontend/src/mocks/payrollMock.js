import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { timeToMinutes } from '../services/scheduling';
import { todayISO } from '../services/format';

function computeMonthlyEntry(db, inst, month) {
  const existingRow = db.payroll.find(
    (p) => Number(p.instructor_id) === Number(inst.id) && p.month === month
  );

  const completed = db.lessons.filter(
    (l) =>
      Number(l.instructor_id) === Number(inst.id) &&
      String(l.lesson_date || '').startsWith(month) &&
      l.status === 'completed'
  );

  const currMonth = todayISO().slice(0, 7);
  if (existingRow && completed.length === 0 && month < currMonth) {
    return existingRow;
  }

  const totalMinutes = completed.reduce((sum, l) => {
    const mins = timeToMinutes(l.end_time) - timeToMinutes(l.start_time);
    return sum + (mins > 0 ? mins : 45);
  }, 0);

  const rate = existingRow?.rate || inst.hourly_rate || db.settings?.default_hourly_rate || 25000;
  const hours_taught = Number((totalMinutes / 60).toFixed(2));
  const lessons_count = completed.length;
  const amount = Math.round(hours_taught * rate);

  if (existingRow) {
    Object.assign(existingRow, { hours_taught, lessons_count, rate, amount });
    return existingRow;
  }

  const created = {
    id: nextId(db.payroll),
    instructor_id: inst.id,
    month,
    hours_taught,
    lessons_count,
    rate,
    amount,
    status: 'pending',
  };
  db.payroll.push(created);
  return created;
}

export const payrollMock = {
  async list({ month, instructor_id } = {}) {
    await mockDelay();
    const db = getDb();
    const targetMonth = month || todayISO().slice(0, 7);
    const targetInstructors = db.instructors.filter(
      (inst) =>
        inst.approval_status === 'approved' &&
        (!instructor_id || Number(inst.id) === Number(instructor_id))
    );

    const items = targetInstructors.map((inst) => {
      const row = computeMonthlyEntry(db, inst, targetMonth);
      return {
        ...row,
        instructor_name: inst.name || 'Instructor',
        shift: inst.shift || '',
      };
    });

    saveDb(db);
    return { items, total: items.length };
  },

  async getInstructorPayroll(instructorId, { month } = {}) {
    await mockDelay(120);
    const db = getDb();
    const targetMonth = month || todayISO().slice(0, 7);
    const inst = db.instructors.find((i) => Number(i.id) === Number(instructorId));
    if (!inst) return { items: [], total: 0 };

    const row = computeMonthlyEntry(db, inst, targetMonth);
    saveDb(db);
    return {
      items: [
        {
          ...row,
          instructor_name: inst.name || 'Instructor',
          shift: inst.shift || '',
        },
      ],
      total: 1,
    };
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
