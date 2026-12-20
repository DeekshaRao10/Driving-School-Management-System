import { http } from './api';

const dataOf = (request) => request.then((response) => response.data);
const itemsOf = (response) => response?.items || [];

export const adminApi = {
  getDashboard: () => dataOf(http.get('/dashboard')),
  getReportOverview: () => dataOf(http.get('/reports/overview')),

  listLearners: () => dataOf(http.get('/learners')),
  getLearnerProgress: (id) => dataOf(http.get(`/learner-progress/${id}`)),
  getLearnerProgressOverview: async () => {
    const [learnerResponse, lessonResponse, courseResponse] = await Promise.all([
      dataOf(http.get('/learners')),
      dataOf(http.get('/lessons')),
      dataOf(http.get('/courses')),
    ]);
    const courses = new Map(itemsOf(courseResponse).map((course) => [course.id, course]));
    const lessonsByLearner = new Map();
    itemsOf(lessonResponse).forEach((lesson) => {
      const current = lessonsByLearner.get(lesson.learner_id) || [];
      current.push(lesson);
      lessonsByLearner.set(lesson.learner_id, current);
    });

    return {
      items: itemsOf(learnerResponse).map((learner) => {
        const lessons = lessonsByLearner.get(learner.id) || [];
        const completed = lessons.filter((lesson) => lesson.status === 'completed').length;
        const lateCancelled = lessons.filter((lesson) => lesson.status === 'late_cancelled').length;
        const courseLessonTotal = courses.get(learner.course_id)?.total_lessons;
        return {
          learner_id: learner.id,
          learner_name: learner.name,
          total_lessons: lessons.length,
          completed_lessons: completed,
          scheduled_lessons: lessons.filter((lesson) => lesson.status === 'scheduled').length,
          remaining_lessons: courseLessonTotal == null
            ? null
            : Math.max(Number(courseLessonTotal) - completed - lateCancelled, 0),
        };
      }),
    };
  },
  listLicences: async () => {
    const [licenceResponse, learnerResponse] = await Promise.all([
      dataOf(http.get('/learner-licenses')),
      dataOf(http.get('/learners')),
    ]);
    const learners = new Map(itemsOf(learnerResponse).map((learner) => [learner.id, learner]));
    return {
      ...licenceResponse,
      items: itemsOf(licenceResponse).map((licence) => ({
        ...licence,
        stage: licence.status,
        learner_name: learners.get(licence.learner_id)?.name || `Learner #${licence.learner_id}`,
        phone: learners.get(licence.learner_id)?.phone || '',
      })),
    };
  },
  getLearnerLicence: async (learnerId) => {
    const response = await adminApi.listLicences();
    return response.items.find((licence) => licence.learner_id === Number(learnerId)) || null;
  },
  createLicence: (payload) => dataOf(http.post('/learner-licenses', payload)),
  updateLicence: (id, payload) => dataOf(http.put(`/learner-licenses/${id}`, payload)),
  saveLearnerLicence: async (learnerId, payload) => {
    const response = await dataOf(http.get('/learner-licenses'));
    const licence = itemsOf(response).find((item) => item.learner_id === Number(learnerId));
    return licence
      ? adminApi.updateLicence(licence.id, payload)
      : adminApi.createLicence({ learner_id: Number(learnerId), ...payload });
  },

  listCourses: () => dataOf(http.get('/courses')),
  listInstructors: () => dataOf(http.get('/instructors')),
  listPendingInstructors: () => dataOf(http.get('/admin/instructors/pending')),
  approveInstructor: (id) => dataOf(http.put(`/admin/instructors/${id}/approve`)),
  listInstructorPayments: () => dataOf(http.get('/instructor-payments')),
  createInstructorPayment: (payload) => dataOf(http.post('/instructor-payments', payload)),
  updateInstructorPaymentStatus: (id, status) =>
    dataOf(http.put(`/instructor-payments/${id}/status`, { status })),

  listLessons: () => dataOf(http.get('/lessons')),
  createLesson: (payload) => dataOf(http.post('/lessons', payload)),
  updateLesson: (id, payload) => dataOf(http.put(`/lessons/${id}`, payload)),

  listVehicles: () => dataOf(http.get('/vehicles')),
  updateVehicleMaintenance: (id, underMaintenance) =>
    dataOf(
      http.put(`/vehicles/${id}/maintenance`, null, {
        params: { under_maintenance: underMaintenance },
      })
    ),
  listBreakdowns: () => dataOf(http.get('/vehicle-breakdowns')),
  reportBreakdown: (payload) => dataOf(http.post('/vehicle-breakdowns', payload)),
  resolveBreakdown: (id) => dataOf(http.put(`/vehicle-breakdowns/${id}/resolve`)),
  listVehicleExpenses: () => dataOf(http.get('/vehicle-expenses')),
  createVehicleExpense: (payload) =>
    dataOf(http.post('/vehicle-expenses', {
      ...payload,
      vehicle_id: Number(payload.vehicle_id),
      amount: Number(payload.amount),
    })),

  listEnquiries: () => dataOf(http.get('/enquiries')),
  listDocuments: () => dataOf(http.get('/learner-documents')),
  listPayments: () => dataOf(http.get('/payments')),
  listPaymentSummaries: () => dataOf(http.get('/payments/summaries')),
  createPayment: (payload) =>
    dataOf(http.post('/payments', {
      learner_id: Number(payload.learner_id),
      amount: Number(payload.amount) / 100,
      payment_method: payload.payment_method,
      status: 'paid',
    })),

  listInstructorPaymentsForMonth: async (month) => {
    const response = await dataOf(http.get('/instructor-payments'));
    return {
      ...response,
      items: itemsOf(response).filter((payment) => String(payment.period_start).startsWith(month)),
    };
  },

  listPaymentsForAdmin: async ({ payment_method, from, to } = {}) => {
    const [paymentResponse, learnerResponse] = await Promise.all([
      dataOf(http.get('/payments')),
      dataOf(http.get('/learners')),
    ]);
    const learnerNames = new Map(
      itemsOf(learnerResponse).map((learner) => [learner.id, learner.name])
    );
    const items = itemsOf(paymentResponse)
      .filter((payment) => !payment_method || payment.payment_method === payment_method)
      .filter((payment) => !from || String(payment.payment_date).slice(0, 10) >= from)
      .filter((payment) => !to || String(payment.payment_date).slice(0, 10) <= to)
      .map((payment) => ({
        ...payment,
        learner_name: learnerNames.get(payment.learner_id) || `Learner #${payment.learner_id}`,
      }));
    return { items, total: items.length };
  },

  listInvoices: async () => {
    const payments = await adminApi.listPaymentsForAdmin({});
    const items = payments.items
      .filter((payment) => payment.status === 'paid')
      .map((payment) => ({
        ...payment,
        invoice_no: `Payment #${payment.id}`,
        subtotal: payment.amount,
        total: payment.total_amount,
      }));
    return { items, total: items.length };
  },

  listDues: async () => {
    const [summaryResponse, learnerResponse] = await Promise.all([
      dataOf(http.get('/payments/summaries')),
      dataOf(http.get('/learners')),
    ]);
    const learners = new Map(
      itemsOf(learnerResponse).map((learner) => [learner.id, learner])
    );
    const items = (Array.isArray(summaryResponse) ? summaryResponse : itemsOf(summaryResponse))
      .filter((summary) => Number(summary.outstanding_balance) > 0)
      .map((summary) => ({
        ...summary,
        learner_phone: learners.get(summary.learner_id)?.phone || '',
        balance: Number(summary.outstanding_balance),
      }));
    return { items, total: items.length };
  },

  getRevenueByCourse: async () => {
    const [paymentResponse, learnerResponse, courseResponse] = await Promise.all([
      http.get('/payments'),
      http.get('/learners'),
      http.get('/courses'),
    ]);
    const learnerCourses = new Map(
      itemsOf(learnerResponse.data).map((learner) => [learner.id, learner.course_id])
    );
    const courseNames = new Map(
      itemsOf(courseResponse.data).map((course) => [course.id, course.name])
    );
    const totals = new Map();
    itemsOf(paymentResponse.data)
      .filter((payment) => payment.status === 'paid')
      .forEach((payment) => {
        const name = courseNames.get(learnerCourses.get(payment.learner_id));
        if (name) totals.set(name, (totals.get(name) || 0) + Number(payment.amount || 0));
      });
    return {
      items: [...totals].map(([course, amount]) => ({ course, amount })),
    };
  },

  getEnquiryConversion: async () => {
    const enquiries = itemsOf(await dataOf(http.get('/enquiries')));
    const converted = enquiries.filter((enquiry) => enquiry.status === 'converted').length;
    return {
      items: [{
        source: 'all_enquiries',
        total: enquiries.length,
        converted,
        rate: enquiries.length ? Math.round((converted / enquiries.length) * 100) : 0,
      }],
    };
  },
};
