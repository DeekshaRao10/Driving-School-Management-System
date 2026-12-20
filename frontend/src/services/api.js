import axios from 'axios';
import toast from 'react-hot-toast';
import { authMock } from '../mocks/authMock';
import { enquiriesMock } from '../mocks/enquiriesMock';
import { learnersMock } from '../mocks/learnersMock';
import { coursesMock } from '../mocks/coursesMock';
import { instructorsMock } from '../mocks/instructorsMock';
import { lessonsMock } from '../mocks/lessonsMock';
import { progressMock } from '../mocks/progressMock';
import { practiceTestsMock } from '../mocks/practiceTestsMock';
import { licencesMock } from '../mocks/licencesMock';
import { vehiclesMock } from '../mocks/vehiclesMock';
import { paymentsMock } from '../mocks/paymentsMock';
import { payrollMock } from '../mocks/payrollMock';
import { reportsMock } from '../mocks/reportsMock';
import { notificationsMock } from '../mocks/notificationsMock';
import { settingsMock } from '../mocks/settingsMock';
import { publicMock } from '../mocks/publicMock';

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8002/api/v1';
export const TOKEN_STORAGE_KEY = 'fg_access_token';

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

const publicHttp = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

function extractFilenameFromDisposition(headerValue, fallback) {
  if (!headerValue) return fallback;
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(headerValue);
  return match?.[1]?.trim() || fallback;
}

function ensurePdfBlob(data) {
  if (data instanceof Blob) {
    return data.type === 'application/pdf'
      ? data
      : new Blob([data], { type: 'application/pdf' });
  }
  return new Blob([data], { type: 'application/pdf' });
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const detail = error.response?.data?.detail;
    if (status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('fg:unauthorized'));
    } else if (typeof detail === 'string') {
      toast.error(detail);
    }
    return Promise.reject(error);
  }
);

export function getApiErrorMessage(err, fallback = 'Something went wrong') {
  const detail = err?.response?.data?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((d) => d.msg || d.message || String(d)).join(', ');
  }
  return err?.message || fallback;
}

const dataOf = (promise) => promise.then((r) => r.data);

function normalizeUser(user) {
  if (!user) return user;

  const profileCompleted = user.role === 'admin' ||
    (user.role === 'student' && Boolean(user.learner_id)) ||
    (user.role === 'instructor' && Boolean(user.instructor_id));

  return {
    ...user,
    full_name: user.full_name || user.name,
    profile_completed: user.profile_completed ?? profileCompleted,
    approval_status: user.approval_status ||
      (user.role === 'instructor' ? (user.is_approved ? 'approved' : 'pending') : 'approved'),
  };
}

export const authApi = {
  register: (payload) => {
    if (USE_MOCKS) return authMock.register(payload);

    const endpoint = {
      student: '/auth/register/student',
      instructor: '/auth/register/instructor',
    }[payload.role];
    if (!endpoint) throw new Error('Choose a valid account type');
    const { full_name, email, phone, password } = payload;
    return dataOf(
      http.post(endpoint, { name: full_name, email, phone, password })
    );
  },
  login: (payload) => {
    if (USE_MOCKS) return authMock.login(payload);
    const form = new URLSearchParams();
    form.append('username', payload.email || payload.username || '');
    form.append('password', payload.password || '');
    return dataOf(
      http.post('/auth/login', form, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
    );
  },
  me: async () =>
    normalizeUser(await (USE_MOCKS ? authMock.me() : dataOf(http.get('/auth/me')))),
  updateMe: (payload) =>
    USE_MOCKS ? authMock.updateMe(payload) : dataOf(http.put('/auth/me', payload)),
  createLearnerProfile: (payload) =>
    USE_MOCKS ? authMock.createLearnerProfile(payload) : dataOf(http.post('/profiles/student', payload)),
  createInstructorProfile: (payload) =>
    USE_MOCKS
      ? authMock.createInstructorProfile(payload)
      : dataOf(http.post('/profiles/instructor', { gender: payload.gender })),
};

export const enquiriesApi = {
  list: (params) =>
    USE_MOCKS ? enquiriesMock.list(params) : dataOf(http.get('/enquiries', { params })),
  create: (payload) =>
    USE_MOCKS ? enquiriesMock.create(payload) : dataOf(publicHttp.post('/enquiries', payload)),
  update: (id, payload) =>
    USE_MOCKS ? enquiriesMock.update(id, payload) : dataOf(http.put(`/enquiries/${id}`, payload)),
  updateStatus: (id, payload) =>
    USE_MOCKS
      ? enquiriesMock.updateStatus(id, payload)
      : dataOf(http.put(`/enquiries/${id}/status`, payload)),
  remove: (id) =>
    USE_MOCKS ? enquiriesMock.remove(id) : dataOf(http.delete(`/enquiries/${id}`)),
  convert: (id, payload) =>
    USE_MOCKS
      ? enquiriesMock.updateStatus(id, { status: 'converted', ...(typeof payload === 'object' ? payload : { learner_id: payload }) })
      : dataOf(http.put(`/enquiries/${id}/status`, { status: 'converted', ...(typeof payload === 'object' ? payload : {}) })),
};

export const learnerDocumentsApi = {
  listAll: () =>
    USE_MOCKS ? learnersMock.listAllDocuments() : dataOf(http.get('/learner-documents')),
  listByLearner: (learnerId) =>
    USE_MOCKS
      ? learnersMock.getDocuments(learnerId)
      : dataOf(http.get(`/learner-documents/learner/${learnerId}`)),
  upload: ({ document_type, file, learner_id }) => {
    if (USE_MOCKS) {
      return learnersMock.uploadDocument({ document_type, file, learner_id });
    }
    const formData = new FormData();
    formData.append('document_type', document_type);
    formData.append('file', file);
    if (learner_id != null && learner_id !== '') {
      formData.append('learner_id', String(learner_id));
    }
    return dataOf(
      http.post('/learner-documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    );
  },
  updateStatus: (documentId, payload) =>
    USE_MOCKS
      ? learnersMock.updateDocumentStatus(documentId, payload)
      : dataOf(http.put(`/learner-documents/${documentId}/status`, payload)),
  downloadFile: async (documentId, fileName = `document-${documentId}`) => {
    if (USE_MOCKS) {
      const blob = await learnersMock.downloadDocumentBlob(documentId);
      triggerBlobDownload(blob, fileName);
      return;
    }
    const res = await http.get(`/learner-documents/${documentId}/file`, { responseType: 'blob' });
    triggerBlobDownload(res.data, fileName);
  },
};

export const learnersApi = {
  list: (params) =>
    USE_MOCKS ? learnersMock.list(params) : dataOf(http.get('/learners', { params })),
  get: (id) => (USE_MOCKS ? learnersMock.get(id) : dataOf(http.get(`/learners/${id}`))),
  create: (payload) =>
    USE_MOCKS ? learnersMock.create(payload) : dataOf(http.post('/learners', payload)),
  update: (id, payload) =>
    USE_MOCKS ? learnersMock.update(id, payload) : dataOf(http.put(`/learners/${id}`, payload)),
  remove: (id) =>
    USE_MOCKS ? learnersMock.remove(id) : dataOf(http.delete(`/learners/${id}`)),
  getHistory: (id) =>
    USE_MOCKS ? learnersMock.getHistory(id) : dataOf(http.get(`/learners/${id}/history`)),
  getDocuments: (id) =>
    USE_MOCKS ? learnersMock.getDocuments(id) : dataOf(http.get(`/learners/${id}/documents`)),
  addDocument: (id, payload) =>
    USE_MOCKS
      ? learnersMock.addDocument(id, payload)
      : dataOf(http.post(`/learners/${id}/documents`, payload)),
  saveSignature: (id, signature_data_url) =>
    USE_MOCKS
      ? learnersMock.saveSignature(id, signature_data_url)
      : dataOf(http.post(`/learners/${id}/enrollment-signature`, { signature_data_url })),
  createShareLink: (id) =>
    USE_MOCKS
      ? learnersMock.createShareLink(id)
      : dataOf(http.post(`/learners/${id}/share-link`)),
};

export const coursesApi = {
  list: () => (USE_MOCKS ? coursesMock.list() : dataOf(http.get('/courses'))),
  create: (payload) =>
    USE_MOCKS ? coursesMock.create(payload) : dataOf(http.post('/courses', payload)),
  update: (id, payload) =>
    USE_MOCKS ? coursesMock.update(id, payload) : dataOf(http.put(`/courses/${id}`, payload)),
};

export const instructorsApi = {
  list: (params) =>
    USE_MOCKS ? instructorsMock.list(params) : dataOf(http.get('/instructors', { params })),
  get: (id) => (USE_MOCKS ? instructorsMock.get(id) : dataOf(http.get(`/instructors/${id}`))),
  create: (payload) =>
    USE_MOCKS ? instructorsMock.create(payload) : dataOf(http.post('/instructors', payload)),
  update: (id, payload) =>
    USE_MOCKS
      ? instructorsMock.update(id, payload)
      : dataOf(http.put(`/instructors/${id}`, payload)),
  approve: (id) =>
    USE_MOCKS
      ? instructorsMock.approve(id)
      : dataOf(http.put(`/instructors/${id}/approve`)),
  reject: (id, reason) =>
    USE_MOCKS
      ? instructorsMock.reject(id, reason)
      : dataOf(http.put(`/instructors/${id}/reject`, { reason })),
  getLeaves: (id) =>
    USE_MOCKS ? instructorsMock.getLeaves(id) : dataOf(http.get(`/instructors/${id}/leaves`)),
  addLeave: (id, payload) =>
    USE_MOCKS
      ? instructorsMock.addLeave(id, payload)
      : dataOf(http.post(`/instructors/${id}/leaves`, payload)),
};

export const lessonsApi = {
  list: (params) =>
    USE_MOCKS ? lessonsMock.list(params) : dataOf(http.get('/lessons', { params })),
  availability: (params) =>
    USE_MOCKS
      ? lessonsMock.availability(params)
      : dataOf(http.get('/lessons/availability', { params })),
  create: (payload) =>
    USE_MOCKS ? lessonsMock.create(payload) : dataOf(http.post('/lessons', payload)),
  update: (id, payload) =>
    USE_MOCKS ? lessonsMock.update(id, payload) : dataOf(http.put(`/lessons/${id}`, payload)),
  remove: (id) =>
    USE_MOCKS ? lessonsMock.remove(id) : dataOf(http.delete(`/lessons/${id}`)),
};

export const progressApi = {
  getLessonFeedback: (lessonId) =>
    USE_MOCKS
      ? progressMock.getLessonFeedback(lessonId)
      : dataOf(http.get(`/lessons/${lessonId}/feedback`)),
  addLessonFeedback: (lessonId, payload) =>
    USE_MOCKS
      ? progressMock.addLessonFeedback(lessonId, payload)
      : dataOf(http.post(`/lessons/${lessonId}/feedback`, payload)),
  getLearnerProgress: (learnerId) =>
    USE_MOCKS
      ? progressMock.getLearnerProgress(learnerId)
      : dataOf(http.get(`/learners/${learnerId}/progress`)),
  getPublicProgress: (token) =>
    USE_MOCKS
      ? progressMock.getPublicProgress(token)
      : dataOf(http.get(`/public/progress/${token}`)),
};

export const practiceTestsApi = {
  list: () => (USE_MOCKS ? practiceTestsMock.list() : dataOf(http.get('/practice-tests'))),
  get: (id) =>
    USE_MOCKS ? practiceTestsMock.get(id) : dataOf(http.get(`/practice-tests/${id}`)),
  submitAttempt: (id, payload) =>
    USE_MOCKS
      ? practiceTestsMock.submitAttempt(id, payload)
      : dataOf(http.post(`/practice-tests/${id}/attempts`, payload)),
  listAttempts: (params) =>
    USE_MOCKS
      ? practiceTestsMock.listAttempts(params)
      : dataOf(http.get('/practice-attempts', { params })),
  readiness: (params) =>
    USE_MOCKS
      ? practiceTestsMock.readiness(params)
      : dataOf(http.get('/practice-tests/readiness', { params })),
};

export const licencesApi = {
  list: (params) =>
    USE_MOCKS ? licencesMock.list(params) : dataOf(http.get('/licences', { params })),
  get: (learnerId) =>
    USE_MOCKS ? licencesMock.get(learnerId) : dataOf(http.get(`/licences/${learnerId}`)),
  update: (learnerId, payload) =>
    USE_MOCKS
      ? licencesMock.update(learnerId, payload)
      : dataOf(http.put(`/licences/${learnerId}`, payload)),
  listTests: (params) =>
    USE_MOCKS ? licencesMock.listTests(params) : dataOf(http.get('/rto-tests', { params })),
  createTest: (payload) =>
    USE_MOCKS ? licencesMock.createTest(payload) : dataOf(http.post('/rto-tests', payload)),
  updateTest: (id, payload) =>
    USE_MOCKS ? licencesMock.updateTest(id, payload) : dataOf(http.put(`/rto-tests/${id}`, payload)),
};

export const vehiclesApi = {
  list: (params) =>
    USE_MOCKS ? vehiclesMock.list(params) : dataOf(http.get('/vehicles', { params })),
  get: (id) => (USE_MOCKS ? vehiclesMock.get(id) : dataOf(http.get(`/vehicles/${id}`))),
  create: (payload) =>
    USE_MOCKS ? vehiclesMock.create(payload) : dataOf(http.post('/vehicles', payload)),
  update: (id, payload) =>
    USE_MOCKS ? vehiclesMock.update(id, payload) : dataOf(http.put(`/vehicles/${id}`, payload)),
  getDocuments: (id) =>
    USE_MOCKS ? vehiclesMock.getDocuments(id) : dataOf(http.get(`/vehicles/${id}/documents`)),
  addDocument: (id, payload) =>
    USE_MOCKS
      ? vehiclesMock.addDocument(id, payload)
      : dataOf(http.post(`/vehicles/${id}/documents`, payload)),
  getServices: (id) =>
    USE_MOCKS ? vehiclesMock.getServices(id) : dataOf(http.get(`/vehicles/${id}/services`)),
  addService: (id, payload) =>
    USE_MOCKS
      ? vehiclesMock.addService(id, payload)
      : dataOf(http.post(`/vehicles/${id}/services`, payload)),
  getFuelLogs: (id) =>
    USE_MOCKS ? vehiclesMock.getFuelLogs(id) : dataOf(http.get(`/vehicles/${id}/fuel-logs`)),
  addFuelLog: (id, payload) =>
    USE_MOCKS
      ? vehiclesMock.addFuelLog(id, payload)
      : dataOf(http.post(`/vehicles/${id}/fuel-logs`, payload)),
  listBreakdowns: () =>
    USE_MOCKS ? vehiclesMock.listBreakdowns() : dataOf(http.get('/breakdowns')),
  reportBreakdown: (payload) =>
    USE_MOCKS ? vehiclesMock.reportBreakdown(payload) : dataOf(http.post('/breakdowns', payload)),
  updateBreakdown: (id, payload) =>
    USE_MOCKS
      ? vehiclesMock.updateBreakdown(id, payload)
      : dataOf(http.put(`/breakdowns/${id}`, payload)),
  reassignBreakdown: (id, assignments) =>
    USE_MOCKS
      ? vehiclesMock.reassignBreakdown(id, assignments)
      : dataOf(http.post(`/breakdowns/${id}/reassign`, { assignments })),
  listFines: () => (USE_MOCKS ? vehiclesMock.listFines() : dataOf(http.get('/fines'))),
  createFine: (payload) =>
    USE_MOCKS ? vehiclesMock.createFine(payload) : dataOf(http.post('/fines', payload)),
  updateFine: (id, payload) =>
    USE_MOCKS ? vehiclesMock.updateFine(id, payload) : dataOf(http.put(`/fines/${id}`, payload)),
};

export const paymentsApi = {
  list: (params) =>
    USE_MOCKS ? paymentsMock.list(params) : dataOf(http.get('/payments', { params })),
  create: (payload) =>
    USE_MOCKS ? paymentsMock.create(payload) : dataOf(http.post('/payments', payload)),
  getStudentOverview: () =>
    USE_MOCKS ? paymentsMock.getStudentOverview() : dataOf(http.get('/student/payment-overview')),
  createRazorpayOrder: (amountRupees) =>
    USE_MOCKS
      ? paymentsMock.createRazorpayOrder(amountRupees)
      : dataOf(http.post('/payments/razorpay/order', { amount: Number(amountRupees) })),
  verifyRazorpayPayment: (payload) =>
    USE_MOCKS
      ? paymentsMock.verifyRazorpayPayment(payload)
      : dataOf(http.post('/payments/razorpay/verify', payload)),
  downloadReceiptPdf: async (paymentId, { isStudent = false, autoDownload = true } = {}) => {
    const fallbackName = `FirstGear-Receipt-${paymentId}.pdf`;
    if (USE_MOCKS) {
      const blob = ensurePdfBlob(await paymentsMock.downloadReceiptPdf(paymentId));
      if (autoDownload) triggerBlobDownload(blob, fallbackName);
      return { blob, filename: fallbackName };
    }
    const path = isStudent
      ? `/payments/student/${paymentId}/receipt.pdf`
      : `/payments/${paymentId}/receipt.pdf`;
    try {
      const res = await http.get(path, { responseType: 'blob' });
      const filename = extractFilenameFromDisposition(
        res.headers?.['content-disposition'],
        fallbackName
      );
      const blob = ensurePdfBlob(res.data);
      if (autoDownload) triggerBlobDownload(blob, filename);
      return { blob, filename };
    } catch (err) {
      let detailMsg = '';
      if (err?.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text();
          const parsed = JSON.parse(text);
          if (typeof parsed?.detail === 'string') {
            detailMsg = parsed.detail;
          }
        } catch {
          // ignore non-JSON error blob
        }
      }
      if (detailMsg) {
        throw new Error(detailMsg, { cause: err });
      }
      throw err;
    }
  },
  listInvoices: (params) =>
    USE_MOCKS ? paymentsMock.listInvoices(params) : dataOf(http.get('/invoices', { params })),
  getInvoice: (id) =>
    USE_MOCKS ? paymentsMock.getInvoice(id) : dataOf(http.get(`/invoices/${id}`)),
  createInvoice: (payload) =>
    USE_MOCKS ? paymentsMock.createInvoice(payload) : dataOf(http.post('/invoices', payload)),
  listDues: () => (USE_MOCKS ? paymentsMock.listDues() : dataOf(http.get('/dues'))),
};

export const payrollApi = {
  list: (params) =>
    USE_MOCKS ? payrollMock.list(params) : dataOf(http.get('/payroll', { params })),
  getInstructor: (instructorId, params) =>
    USE_MOCKS
      ? payrollMock.getInstructorPayroll(instructorId, params)
      : dataOf(http.get(`/payroll/${instructorId}`, { params })),
  update: (id, payload) =>
    USE_MOCKS ? payrollMock.update(id, payload) : dataOf(http.put(`/payroll/${id}`, payload)),
};

export const reportsApi = {
  dashboard: () => (USE_MOCKS ? reportsMock.dashboard() : dataOf(http.get('/dashboard'))),
  summary: (params) =>
    USE_MOCKS ? reportsMock.summary(params) : dataOf(http.get('/reports/summary', { params })),
  incomeByCourse: () =>
    USE_MOCKS ? reportsMock.incomeByCourse() : dataOf(http.get('/reports/income-by-course')),
  vehicleCosts: () =>
    USE_MOCKS ? reportsMock.vehicleCosts() : dataOf(http.get('/reports/vehicle-costs')),
  passRate: () => (USE_MOCKS ? reportsMock.passRate() : dataOf(http.get('/reports/pass-rate'))),
  enquiryConversion: () =>
    USE_MOCKS
      ? reportsMock.enquiryConversion()
      : dataOf(http.get('/reports/enquiry-conversion')),
  breakdowns: () =>
    USE_MOCKS ? reportsMock.breakdowns() : dataOf(http.get('/reports/breakdowns')),
};

export const notificationsApi = {
  list: (userId) =>
    USE_MOCKS ? notificationsMock.list(userId) : dataOf(http.get('/notifications')),
  markRead: (id) =>
    USE_MOCKS ? notificationsMock.markRead(id) : dataOf(http.put(`/notifications/${id}/read`)),
  markAllRead: (userId) =>
    USE_MOCKS
      ? notificationsMock.markAllRead(userId)
      : dataOf(http.put('/notifications/read-all')),
};

export const settingsApi = {
  get: () => (USE_MOCKS ? settingsMock.get() : dataOf(http.get('/settings'))),
  update: (payload) =>
    USE_MOCKS ? settingsMock.update(payload) : dataOf(http.put('/settings', payload)),
  listUsers: () => (USE_MOCKS ? settingsMock.listUsers() : dataOf(http.get('/users'))),
  createUser: (payload) =>
    USE_MOCKS ? settingsMock.createUser(payload) : dataOf(http.post('/users', payload)),
  resetDemo: () => settingsMock.resetDemo(),
};

export const publicApi = {
  getInfo: () => (USE_MOCKS ? publicMock.getInfo() : dataOf(publicHttp.get('/public/info'))),
  getCourses: () =>
    USE_MOCKS ? publicMock.getCourses() : dataOf(publicHttp.get('/public/courses')),
  createEnquiry: (payload) =>
    USE_MOCKS
      ? publicMock.createEnquiry(payload)
      : dataOf(publicHttp.post('/enquiries', payload)),
};
