import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { computeLlDates, getLlStatus, getMostUsedVehicleId } from '../services/rules';

export const licencesMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = db.licences.map((lic) => {
      const learner = db.learners.find((l) => Number(l.id) === Number(lic.learner_id));
      const llStatus = getLlStatus(lic);
      const tests = db.rto_tests.filter((t) => Number(t.learner_id) === Number(lic.learner_id));
      const preferredVehicleId = getMostUsedVehicleId(lic.learner_id, db.lessons);
      return {
        ...lic,
        learner_name: learner?.name || 'Unknown',
        phone: learner?.phone || '',
        course_id: learner?.course_id || null,
        ll_status: llStatus,
        tests,
        most_used_vehicle_id: preferredVehicleId,
      };
    });

    if (params.instructor_id) {
      const myIds = new Set(
        db.lessons
          .filter((l) => Number(l.instructor_id) === Number(params.instructor_id))
          .map((l) => Number(l.learner_id))
      );
      items = items.filter((i) => myIds.has(Number(i.learner_id)));
    }
    if (params.stage) {
      items = items.filter((i) => i.stage === params.stage);
    }
    return { items, total: items.length };
  },

  async get(learnerId) {
    await mockDelay(120);
    const db = getDb();
    const lic = db.licences.find((x) => Number(x.learner_id) === Number(learnerId));
    if (!lic) throwApiError(404, 'Licence record not found');
    const tests = db.rto_tests.filter((t) => Number(t.learner_id) === Number(learnerId));
    return {
      ...lic,
      ll_status: getLlStatus(lic),
      tests,
      most_used_vehicle_id: getMostUsedVehicleId(learnerId, db.lessons),
    };
  },

  async update(learnerId, payload) {
    await mockDelay();
    const db = getDb();
    let lic = db.licences.find((x) => Number(x.learner_id) === Number(learnerId));
    if (!lic) {
      lic = { learner_id: Number(learnerId), stage: 'enrolled' };
      db.licences.push(lic);
    }
    Object.assign(lic, payload);
    if (payload.ll_issue_date) {
      const dates = computeLlDates(payload.ll_issue_date);
      lic.dl_eligible_from = dates.dl_eligible_from;
      lic.ll_expiry_date = dates.ll_expiry_date;
      if (lic.stage === 'll_applied' || lic.stage === 'docs_collected' || lic.stage === 'enrolled') {
        const llStatus = getLlStatus(lic);
        lic.stage = llStatus.canBookDlTest ? 'dl_eligible' : 'll_issued';
      }
    }
    saveDb(db);
    return lic;
  },

  async listTests(params = {}) {
    await mockDelay(120);
    const db = getDb();
    let items = [...db.rto_tests];
    if (params.learner_id) {
      items = items.filter((t) => Number(t.learner_id) === Number(params.learner_id));
    }
    items = items.map((t) => {
      const learner = db.learners.find((l) => Number(l.id) === Number(t.learner_id));
      const vehicle = db.vehicles.find((v) => Number(v.id) === Number(t.vehicle_id));
      return {
        ...t,
        learner_name: learner?.name || 'Learner',
        vehicle_number: vehicle?.vehicle_number || null,
      };
    });
    return { items, total: items.length };
  },

  async createTest(payload) {
    await mockDelay();
    const db = getDb();
    const lic = db.licences.find((x) => Number(x.learner_id) === Number(payload.learner_id));

    if (payload.test_type === 'dl') {
      const llStatus = getLlStatus(lic, payload.test_date);
      if (!llStatus.canBookDlTest) {
        throwApiError(400, llStatus.blockReason);
      }
    }

    const prevAttempts = db.rto_tests.filter(
      (t) => Number(t.learner_id) === Number(payload.learner_id) && t.test_type === payload.test_type
    ).length;

    const test = {
      id: nextId(db.rto_tests),
      learner_id: Number(payload.learner_id),
      test_type: payload.test_type,
      test_date: payload.test_date,
      rto_office: payload.rto_office || 'Sangamwadi RTO, Pune',
      vehicle_id: payload.vehicle_id ? Number(payload.vehicle_id) : null,
      result: 'pending',
      attempt_no: prevAttempts + 1,
    };
    db.rto_tests.unshift(test);
    if (lic && payload.test_type === 'dl') {
      lic.stage = 'test_booked';
    } else if (lic && payload.test_type === 'll' && ['enrolled', 'docs_collected'].includes(lic.stage)) {
      lic.stage = 'll_applied';
    }
    saveDb(db);
    return test;
  },

  async updateTest(id, payload) {
    await mockDelay();
    const db = getDb();
    const test = db.rto_tests.find((t) => Number(t.id) === Number(id));
    if (!test) throwApiError(404, 'RTO test not found');
    Object.assign(test, payload);

    const lic = db.licences.find((x) => Number(x.learner_id) === Number(test.learner_id));
    if (lic && test.test_type === 'dl') {
      if (payload.result === 'passed') {
        lic.stage = 'passed';
        lic.dl_number = payload.dl_number || lic.dl_number || `MH12DL2026${String(5000 + test.learner_id)}`;
      } else if (payload.result === 'failed') {
        lic.stage = 'failed';
      }
    } else if (lic && test.test_type === 'll' && payload.result === 'passed') {
      const today = new Date().toISOString().slice(0, 10);
      const dates = computeLlDates(today);
      lic.ll_issue_date = today;
      lic.ll_number = lic.ll_number || `MH12LL2026${String(1000 + test.learner_id)}`;
      lic.dl_eligible_from = dates.dl_eligible_from;
      lic.ll_expiry_date = dates.ll_expiry_date;
      lic.stage = 'll_issued';
    }

    saveDb(db);
    return test;
  },
};
