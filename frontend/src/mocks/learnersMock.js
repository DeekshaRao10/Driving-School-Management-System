import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { calculateInvoiceTotals } from '../services/rules';

export const learnersMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.learners];

    if (params.instructor_id) {
      const myLearnerIds = new Set(
        db.lessons
          .filter((l) => Number(l.instructor_id) === Number(params.instructor_id))
          .map((l) => Number(l.learner_id))
      );
      items = items.filter((l) => myLearnerIds.has(Number(l.id)));
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter((l) => {
        const lic = db.licences.find((x) => Number(x.learner_id) === Number(l.id));
        return (
          l.name.toLowerCase().includes(q) ||
          l.phone.includes(q) ||
          l.email.toLowerCase().includes(q) ||
          (lic?.ll_number || '').toLowerCase().includes(q)
        );
      });
    }
    if (params.course_id) {
      items = items.filter((l) => Number(l.course_id) === Number(params.course_id));
    }
    if (params.status) {
      items = items.filter((l) => l.status === params.status);
    }
    if (params.stage) {
      items = items.filter((l) => {
        const lic = db.licences.find((x) => Number(x.learner_id) === Number(l.id));
        return lic?.stage === params.stage;
      });
    }
    if (params.has_dues) {
      items = items.filter((l) => {
        const inv = db.invoices.filter((i) => Number(i.learner_id) === Number(l.id));
        const bal = inv.reduce((s, i) => s + (i.balance || 0), 0);
        return bal > 0;
      });
    }

    const enriched = items.map((l) => {
      const lic = db.licences.find((x) => Number(x.learner_id) === Number(l.id));
      const invs = db.invoices.filter((i) => Number(i.learner_id) === Number(l.id));
      const balance = invs.reduce((s, i) => s + (i.balance || 0), 0);
      return {
        ...l,
        licence_stage: lic?.stage || 'enrolled',
        ll_number: lic?.ll_number || '',
        balance,
      };
    });

    return { items: enriched, total: enriched.length };
  },

  async get(id) {
    await mockDelay();
    const db = getDb();
    const learner = db.learners.find((l) => Number(l.id) === Number(id));
    if (!learner) throwApiError(404, 'Learner not found');
    const licence = db.licences.find((x) => Number(x.learner_id) === Number(learner.id)) || null;
    const documents = db.learner_documents.filter((d) => Number(d.learner_id) === Number(learner.id));
    const invoices = db.invoices.filter((i) => Number(i.learner_id) === Number(learner.id));
    const payments = db.payments.filter((p) => Number(p.learner_id) === Number(learner.id));
    return { ...learner, licence, documents, invoices, payments };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    const course = db.courses.find((c) => Number(c.id) === Number(payload.course_id));
    if (!course) throwApiError(404, 'Course not found');

    const learnerId = nextId(db.learners);
    const learner = {
      id: learnerId,
      user_id: null,
      name: payload.name.trim(),
      email: (payload.email || '').trim(),
      phone: payload.phone.trim(),
      address: payload.address.trim(),
      course_id: course.id,
      status: 'active',
      created_at: new Date().toISOString(),
      date_of_birth: payload.date_of_birth || '',
      gender: payload.gender || 'male',
      guardian_name: payload.guardian_name || '',
      guardian_phone: payload.guardian_phone || '',
      pickup_required: Boolean(payload.pickup_required),
      pickup_address: payload.pickup_address || payload.address.trim(),
      preferred_time: payload.preferred_time || '07:00',
      prefers_woman_instructor: Boolean(payload.prefers_woman_instructor),
      has_learner_licence: Boolean(payload.has_learner_licence),
      enquiry_id: payload.enquiry_id || null,
      enrollment_signed_at: payload.signature_data_url ? new Date().toISOString() : null,
      signature_data_url: payload.signature_data_url || '',
      share_token: `fg-${learnerId}-${Date.now().toString().slice(-4)}`,
    };
    db.learners.unshift(learner);

    // Documents from wizard
    if (Array.isArray(payload.documents)) {
      payload.documents.forEach((doc) => {
        db.learner_documents.push({
          id: nextId(db.learner_documents),
          learner_id: learnerId,
          doc_type: doc.doc_type,
          file_url: doc.file_url || doc.name,
          data_url: doc.dataUrl || '',
          uploaded_at: new Date().toISOString(),
        });
      });
    }

    // Licence record
    const hasDocs = Array.isArray(payload.documents) && payload.documents.length > 0;
    db.licences.push({
      learner_id: learnerId,
      stage: payload.has_learner_licence ? 'll_issued' : hasDocs ? 'docs_collected' : 'enrolled',
      ll_number: payload.ll_number || '',
      ll_issue_date: payload.ll_issue_date || null,
      ll_expiry_date: null,
      dl_eligible_from: null,
      dl_number: '',
    });

    // Invoice
    const isWithLicence = course.name.toLowerCase().includes('licence');
    const govtFee = isWithLicence ? 200000 : 0;
    const tuitionFee = Math.max(0, course.fee - govtFee);
    const items = [{ description: `${course.name} Course Tuition Fee`, amount: tuitionFee, gst_applicable: true }];
    if (govtFee > 0) {
      items.push({ description: 'RTO Government LL + DL Official Fees (No GST)', amount: govtFee, gst_applicable: false });
    }
    const totals = calculateInvoiceTotals(items, db.settings.gst_percent);
    const initialPaid = Number(payload.initial_payment_paise) || 0;
    const invoiceId = nextId(db.invoices);
    db.invoices.unshift({
      id: invoiceId,
      invoice_no: `FG-INV-2026-${String(db.invoices.length + 1).padStart(3, '0')}`,
      learner_id: learnerId,
      items,
      ...totals,
      paid: initialPaid,
      balance: Math.max(0, totals.total - initialPaid),
      issued_at: new Date().toISOString(),
    });

    if (initialPaid > 0) {
      db.payments.unshift({
        id: nextId(db.payments),
        learner_id: learnerId,
        invoice_id: invoiceId,
        amount: initialPaid,
        payment_method: payload.payment_method || 'UPI',
        payment_type: 'course_fee',
        payment_date: new Date().toISOString().slice(0, 10),
        status: 'paid',
        reference_no: payload.reference_no || `FG-PAY-${Date.now().toString().slice(-5)}`,
      });
    }

    if (payload.enquiry_id) {
      const enq = db.enquiries.find((e) => Number(e.id) === Number(payload.enquiry_id));
      if (enq) {
        enq.status = 'converted';
        enq.converted_learner_id = learnerId;
      }
    }

    saveDb(db);
    return learner;
  },

  async update(id, payload) {
    await mockDelay();
    const db = getDb();
    const idx = db.learners.findIndex((l) => Number(l.id) === Number(id));
    if (idx === -1) throwApiError(404, 'Learner not found');
    db.learners[idx] = { ...db.learners[idx], ...payload };
    saveDb(db);
    return db.learners[idx];
  },

  async remove(id) {
    await mockDelay();
    const db = getDb();
    db.learners = db.learners.filter((l) => Number(l.id) !== Number(id));
    saveDb(db);
    return { ok: true };
  },

  async getDocuments(learnerId) {
    await mockDelay(120);
    const db = getDb();
    const items = db.learner_documents
      .filter((d) => Number(d.learner_id) === Number(learnerId))
      .map((d) => ({
        ...d,
        document_type: d.document_type || d.doc_type,
        file_name: d.file_name || d.file_url || `document-${d.id}`,
        status: d.status || 'pending',
        remarks: d.remarks || '',
      }));
    return { items, total: items.length };
  },

  async listAllDocuments() {
    await mockDelay(120);
    const db = getDb();
    const items = db.learner_documents.map((d) => {
      const learner = db.learners.find((l) => Number(l.id) === Number(d.learner_id));
      return {
        ...d,
        learner_name: learner?.name || `Learner #${d.learner_id}`,
        document_type: d.document_type || d.doc_type,
        file_name: d.file_name || d.file_url || `document-${d.id}`,
        status: d.status || 'pending',
        remarks: d.remarks || '',
      };
    });
    return { items, total: items.length };
  },

  async uploadDocument({ document_type, file, learner_id }) {
    await mockDelay(200);
    const db = getDb();
    let targetLearnerId = learner_id ? Number(learner_id) : null;
    if (!targetLearnerId) {
      const token = localStorage.getItem('fg_access_token') || '';
      const userId = Number(token.split(':')[1] || 0);
      const learner = db.learners.find((l) => Number(l.user_id) === userId);
      if (!learner) throwApiError(400, 'No learner profile linked to current account');
      targetLearnerId = learner.id;
    }

    const docId = nextId(db.learner_documents);
    const doc = {
      id: docId,
      learner_id: targetLearnerId,
      document_type,
      doc_type: document_type,
      file_name: file?.name || `upload-${docId}.pdf`,
      file_url: `/api/v1/learner-documents/${docId}/file`,
      status: 'pending',
      remarks: '',
      uploaded_at: new Date().toISOString(),
    };
    db.learner_documents.unshift(doc);
    saveDb(db);
    return doc;
  },

  async updateDocumentStatus(documentId, { status, remarks = '' }) {
    await mockDelay(150);
    const db = getDb();
    const doc = db.learner_documents.find((d) => Number(d.id) === Number(documentId));
    if (!doc) throwApiError(404, 'Document not found');
    if (!['pending', 'verified', 'rejected'].includes(status)) {
      throwApiError(422, 'Status must be pending, verified, or rejected');
    }
    doc.status = status;
    doc.remarks = remarks || '';
    saveDb(db);
    return doc;
  },

  async downloadDocumentBlob(documentId) {
    await mockDelay(120);
    const db = getDb();
    const doc = db.learner_documents.find((d) => Number(d.id) === Number(documentId));
    if (!doc) throwApiError(404, 'Document not found');
    if (!doc.file_url) {
      throwApiError(404, 'This legacy record has no downloadable file');
    }
    const content = `FirstGear Mock Document\nID: ${doc.id}\nType: ${doc.document_type || doc.doc_type}\nFile: ${doc.file_name || doc.file_url}\nStatus: ${doc.status || 'pending'}\n`;
    return new Blob([content], { type: 'text/plain;charset=utf-8' });
  },

  async addDocument(learnerId, payload) {
    return this.uploadDocument({
      document_type: payload.document_type || payload.doc_type || 'id_proof',
      file: { name: payload.file_url || 'document.pdf' },
      learner_id: learnerId,
    });
  },

  async saveSignature(learnerId, signatureDataUrl) {
    await mockDelay();
    const db = getDb();
    const learner = db.learners.find((l) => Number(l.id) === Number(learnerId));
    if (!learner) throwApiError(404, 'Learner not found');
    learner.signature_data_url = signatureDataUrl;
    learner.enrollment_signed_at = new Date().toISOString();
    saveDb(db);
    return learner;
  },

  async createShareLink(learnerId) {
    await mockDelay(100);
    const db = getDb();
    const learner = db.learners.find((l) => Number(l.id) === Number(learnerId));
    if (!learner) throwApiError(404, 'Learner not found');
    if (!learner.share_token) {
      learner.share_token = `fg-${learner.id}-${Date.now().toString().slice(-4)}`;
      saveDb(db);
    }
    return { share_token: learner.share_token };
  },

  async getHistory(learnerId) {
    await mockDelay(150);
    const db = getDb();
    const learner = db.learners.find((l) => Number(l.id) === Number(learnerId));
    if (!learner) throwApiError(404, 'Learner not found');
    const events = [];
    if (learner.enquiry_id) {
      const enq = db.enquiries.find((e) => Number(e.id) === Number(learner.enquiry_id));
      if (enq) {
        events.push({
          id: `enq-${enq.id}`,
          title: `Enquiry received via ${enq.source}`,
          subtitle: enq.notes || 'Initial phone/walk-in enquiry',
          time: enq.created_at,
          dotColor: 'bg-info',
        });
      }
    }
    events.push({
      id: `enroll-${learner.id}`,
      title: 'Enrolled at FirstGear Driving School',
      subtitle: learner.enrollment_signed_at ? 'Agreement signed' : 'Learner profile created',
      time: learner.created_at,
      dotColor: 'bg-primary',
    });
    db.lessons
      .filter((l) => Number(l.learner_id) === Number(learnerId))
      .slice(-8)
      .forEach((l) => {
        events.push({
          id: `lesson-${l.id}`,
          title: `Lesson (${l.lesson_type}) — ${l.status}`,
          subtitle: `${l.lesson_date} at ${l.start_time}`,
          time: `${l.lesson_date}T${l.start_time}:00Z`,
          dotColor: l.status === 'completed' ? 'bg-accent' : l.status === 'cancelled' ? 'bg-danger' : 'bg-info',
        });
      });
    db.payments
      .filter((p) => Number(p.learner_id) === Number(learnerId))
      .forEach((p) => {
        events.push({
          id: `pay-${p.id}`,
          title: `Payment recorded (${p.payment_method})`,
          subtitle: `Ref: ${p.reference_no || '—'}`,
          time: `${p.payment_date}T12:00:00Z`,
          dotColor: 'bg-accent',
        });
      });
    events.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    return { items: events };
  },
};
