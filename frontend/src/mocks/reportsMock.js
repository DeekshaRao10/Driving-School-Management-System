import { getDb, mockDelay } from './db';
import { todayISO, addDaysISO } from '../services/format';

export const reportsMock = {
  async dashboard() {
    await mockDelay(150);
    const db = getDb();
    const today = todayISO();
    const currMonth = today.slice(0, 7);

    const activeLearners = db.learners.filter((l) => l.status === 'active').length;
    const lessonsToday = db.lessons.filter(
      (l) => l.lesson_date === today && l.status !== 'cancelled'
    ).length;
    const incomeToday = db.payments
      .filter((p) => p.payment_date === today)
      .reduce((s, p) => s + p.amount, 0);
    const incomeMonth = db.payments
      .filter((p) => p.payment_date.startsWith(currMonth))
      .reduce((s, p) => s + p.amount, 0);
    const duesOutstanding = db.invoices.reduce((s, i) => s + (i.balance || 0), 0);
    const openEnquiries = db.enquiries.filter(
      (e) => !['converted', 'lost'].includes(e.status)
    ).length;
    const vehiclesOffRoad = db.vehicles.filter((v) => v.status !== 'available').length;
    const pendingApprovals = db.instructors.filter((i) => i.approval_status === 'pending').length;

    return {
      active_learners: activeLearners,
      lessons_today: lessonsToday,
      income_today: incomeToday,
      income_month: incomeMonth,
      dues_outstanding: duesOutstanding,
      open_enquiries: openEnquiries,
      vehicles_off_road: vehiclesOffRoad,
      pending_approvals: pendingApprovals,
    };
  },

  async summary({ period = 'month', from, to } = {}) {
    await mockDelay();
    const db = getDb();
    const today = todayISO();
    let start = from;
    let end = to || today;
    if (!start) {
      if (period === 'today') start = today;
      else if (period === 'week') start = addDaysISO(today, -7);
      else start = `${today.slice(0, 7)}-01`;
    }

    const filteredPayments = db.payments.filter(
      (p) => p.payment_date >= start && p.payment_date <= end
    );
    const totalIncome = filteredPayments.reduce((s, p) => s + p.amount, 0);
    const duesTotal = db.invoices.reduce((s, i) => s + (i.balance || 0), 0);

    const bySourceMap = {};
    const byMethodMap = {};
    for (const p of filteredPayments) {
      bySourceMap[p.payment_type] = (bySourceMap[p.payment_type] || 0) + p.amount;
      byMethodMap[p.payment_method] = (byMethodMap[p.payment_method] || 0) + p.amount;
    }

    return {
      period,
      start,
      end,
      total_income: totalIncome,
      dues_total: duesTotal,
      payments_count: filteredPayments.length,
      by_source: Object.entries(bySourceMap).map(([source, amount]) => ({ source, amount })),
      by_method: Object.entries(byMethodMap).map(([method, amount]) => ({ method, amount })),
    };
  },

  async incomeByCourse() {
    await mockDelay(140);
    const db = getDb();
    const items = db.courses.map((c) => {
      const learnerIds = new Set(
        db.learners.filter((l) => Number(l.course_id) === Number(c.id)).map((l) => Number(l.id))
      );
      const amount = db.payments
        .filter((p) => learnerIds.has(Number(p.learner_id)))
        .reduce((s, p) => s + p.amount, 0);
      return {
        course_id: c.id,
        course: c.name,
        amount,
        learners: learnerIds.size,
      };
    });
    return { items };
  },

  async vehicleCosts() {
    await mockDelay(140);
    const db = getDb();
    const items = db.vehicles.map((v) => {
      const fuel = db.fuel_logs
        .filter((f) => Number(f.vehicle_id) === Number(v.id))
        .reduce((s, f) => s + f.cost, 0);
      const service = db.vehicle_services
        .filter((sv) => Number(sv.vehicle_id) === Number(v.id))
        .reduce((s, sv) => s + sv.cost, 0);
      const repair = db.breakdowns
        .filter((b) => Number(b.vehicle_id) === Number(v.id))
        .reduce((s, b) => s + (b.repair_cost || 0), 0);
      const lessonsCount = db.lessons.filter(
        (l) => Number(l.vehicle_id) === Number(v.id) && l.status === 'completed'
      ).length;
      return {
        vehicle_id: v.id,
        vehicle_number: v.vehicle_number,
        vehicle_type: v.vehicle_type,
        fuel_cost: fuel,
        service_cost: service,
        repair_cost: repair,
        total_cost: fuel + service + repair,
        lessons_completed: lessonsCount,
      };
    });
    return { items };
  },

  async passRate() {
    await mockDelay(120);
    const db = getDb();
    const completed = db.rto_tests.filter((t) => t.result === 'passed' || t.result === 'failed');
    const firstAttempt = completed.filter((t) => Number(t.attempt_no) === 1);
    const firstPassed = firstAttempt.filter((t) => t.result === 'passed').length;
    const totalPassed = completed.filter((t) => t.result === 'passed').length;
    return {
      total_completed: completed.length,
      total_passed: totalPassed,
      first_attempt_total: firstAttempt.length,
      first_attempt_passed: firstPassed,
      first_attempt_rate: firstAttempt.length ? Math.round((firstPassed / firstAttempt.length) * 100) : 0,
      overall_rate: completed.length ? Math.round((totalPassed / completed.length) * 100) : 0,
    };
  },

  async enquiryConversion() {
    await mockDelay(120);
    const db = getDb();
    const sources = ['call', 'walk_in', 'whatsapp'];
    const items = sources.map((source) => {
      const list = db.enquiries.filter((e) => e.source === source);
      const converted = list.filter((e) => e.status === 'converted').length;
      return {
        source,
        total: list.length,
        converted,
        rate: list.length ? Math.round((converted / list.length) * 100) : 0,
      };
    });
    return { items };
  },

  async breakdowns() {
    await mockDelay(120);
    const db = getDb();
    const map = {};
    for (const b of db.breakdowns) {
      map[b.vehicle_id] = (map[b.vehicle_id] || 0) + 1;
    }
    const items = Object.entries(map).map(([vid, count]) => {
      const v = db.vehicles.find((x) => Number(x.id) === Number(vid));
      return {
        vehicle_id: Number(vid),
        vehicle_number: v?.vehicle_number || `#${vid}`,
        count,
      };
    });
    return { items };
  },
};
