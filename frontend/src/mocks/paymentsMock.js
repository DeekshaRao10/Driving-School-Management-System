import { getDb, saveDb, nextId, mockDelay, throwApiError } from './db';
import { calculateInvoiceTotals } from '../services/rules';

export const paymentsMock = {
  async list(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.payments];
    if (params.learner_id) {
      items = items.filter((p) => Number(p.learner_id) === Number(params.learner_id));
    }
    if (params.payment_method) {
      items = items.filter((p) => p.payment_method === params.payment_method);
    }
    if (params.payment_type) {
      items = items.filter((p) => p.payment_type === params.payment_type);
    }
    if (params.status) {
      items = items.filter((p) => p.status === params.status);
    }
    if (params.from) {
      items = items.filter((p) => p.payment_date >= params.from);
    }
    if (params.to) {
      items = items.filter((p) => p.payment_date <= params.to);
    }

    const enriched = items.map((p) => {
      const learner = db.learners.find((l) => Number(l.id) === Number(p.learner_id));
      const inv = db.invoices.find((i) => Number(i.id) === Number(p.invoice_id));
      return {
        ...p,
        learner_name: learner?.name || 'Learner',
        learner_phone: learner?.phone || '',
        invoice_no: inv?.invoice_no || null,
      };
    });
    return { items: enriched, total: enriched.length };
  },

  async create(payload) {
    await mockDelay();
    const db = getDb();
    if (!payload.amount || Number(payload.amount) <= 0) {
      throwApiError(422, 'Amount must be greater than 0');
    }

    let invoiceId = payload.invoice_id || null;
    if (!invoiceId) {
      const learnerInv = db.invoices.find(
        (i) => Number(i.learner_id) === Number(payload.learner_id) && i.balance > 0
      );
      if (learnerInv) invoiceId = learnerInv.id;
    }

    if (invoiceId) {
      const inv = db.invoices.find((i) => Number(i.id) === Number(invoiceId));
      if (inv) {
        inv.paid += Number(payload.amount);
        inv.balance = Math.max(0, inv.total - inv.paid);
      }
    }

    const payment = {
      id: nextId(db.payments),
      learner_id: Number(payload.learner_id),
      invoice_id: invoiceId,
      amount: Number(payload.amount),
      payment_method: payload.payment_method,
      payment_type: payload.payment_type || 'course_fee',
      payment_date: payload.payment_date || new Date().toISOString().slice(0, 10),
      status: 'paid',
      reference_no: payload.reference_no || `FG-${Date.now().toString().slice(-6)}`,
    };
    db.payments.unshift(payment);
    saveDb(db);
    return payment;
  },

  async listInvoices(params = {}) {
    await mockDelay();
    const db = getDb();
    let items = [...db.invoices];
    if (params.learner_id) {
      items = items.filter((i) => Number(i.learner_id) === Number(params.learner_id));
    }
    const enriched = items.map((inv) => {
      const learner = db.learners.find((l) => Number(l.id) === Number(inv.learner_id));
      return {
        ...inv,
        learner_name: learner?.name || 'Learner',
        learner_phone: learner?.phone || '',
        learner_address: learner?.address || '',
      };
    });
    return { items: enriched, total: enriched.length };
  },

  async getInvoice(id) {
    await mockDelay(100);
    const db = getDb();
    const inv = db.invoices.find((i) => Number(i.id) === Number(id));
    if (!inv) throwApiError(404, 'Invoice not found');
    const learner = db.learners.find((l) => Number(l.id) === Number(inv.learner_id));
    return {
      ...inv,
      learner_name: learner?.name || 'Learner',
      learner_phone: learner?.phone || '',
      learner_address: learner?.address || '',
    };
  },

  async createInvoice(payload) {
    await mockDelay();
    const db = getDb();
    const totals = calculateInvoiceTotals(payload.items || [], db.settings.gst_percent);
    const inv = {
      id: nextId(db.invoices),
      invoice_no: `FG-INV-2026-${String(db.invoices.length + 1).padStart(3, '0')}`,
      learner_id: Number(payload.learner_id),
      items: payload.items || [],
      ...totals,
      paid: 0,
      balance: totals.total,
      issued_at: new Date().toISOString(),
    };
    db.invoices.unshift(inv);
    saveDb(db);
    return inv;
  },

  async listDues() {
    await mockDelay(150);
    const db = getDb();
    const items = db.invoices
      .filter((i) => i.balance > 0)
      .map((i) => {
        const learner = db.learners.find((l) => Number(l.id) === Number(i.learner_id));
        const upcomingTest = db.rto_tests.find(
          (t) => Number(t.learner_id) === Number(i.learner_id) && t.result === 'pending'
        );
        return {
          invoice_id: i.id,
          invoice_no: i.invoice_no,
          learner_id: i.learner_id,
          learner_name: learner?.name || 'Learner',
          learner_phone: learner?.phone || '',
          total: i.total,
          paid: i.paid,
          balance: i.balance,
          issued_at: i.issued_at,
          due_before_test: Boolean(upcomingTest),
          test_date: upcomingTest?.test_date || null,
        };
      });
    return { items, total: items.length };
  },
};
