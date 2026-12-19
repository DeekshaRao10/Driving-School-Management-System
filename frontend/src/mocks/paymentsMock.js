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

  async getStudentOverview() {
    await mockDelay(180);
    const db = getDb();
    const token = localStorage.getItem('fg_access_token') || '';
    const userId = Number(token.split(':')[1] || 0);
    const learner = db.learners.find((l) => Number(l.user_id) === userId);
    if (!learner) throwApiError(404, 'Learner profile not found');

    const gstRate = Number(db.settings?.gst_percent ?? 18);
    const learnerInvoices = db.invoices.filter((i) => Number(i.learner_id) === Number(learner.id));
    const course = db.courses.find((c) => Number(c.id) === Number(learner.course_id));
    const totalFee =
      learnerInvoices.length > 0
        ? learnerInvoices.reduce((s, i) => s + Number(i.subtotal || i.total || 0), 0) / 100
        : Number(course?.fee || 0) / 100;

    const myPayments = db.payments
      .filter((p) => Number(p.learner_id) === Number(learner.id))
      .map((p) => {
        const baseRupees = Number(p.amount || 0) / 100;
        const rate = p.gst_rate ?? gstRate;
        const gstAmt = p.gst_amount ?? Number(((baseRupees * rate) / 100).toFixed(2));
        const totalAmt = p.total_amount ?? Number((baseRupees + gstAmt).toFixed(2));
        return {
          id: p.id,
          amount: Number(baseRupees.toFixed(2)),
          gst_rate: rate,
          gst_amount: gstAmt,
          total_amount: totalAmt,
          payment_method: p.payment_method,
          payment_date: p.payment_date,
          status: p.status,
        };
      });

    const totalPaid = Number(
      myPayments
        .filter((p) => p.status === 'paid')
        .reduce((s, p) => s + Number(p.amount || 0), 0)
        .toFixed(2)
    );
    const outstandingBalance = Math.max(0, Number((totalFee - totalPaid).toFixed(2)));

    return {
      total_fee: Number(totalFee.toFixed(2)),
      total_paid: totalPaid,
      outstanding_balance: outstandingBalance,
      payments: myPayments,
    };
  },

  async createRazorpayOrder(amountRupees) {
    await mockDelay(250);
    const overview = await this.getStudentOverview();
    const baseAmount = Number(amountRupees);
    if (!baseAmount || baseAmount <= 0) {
      throwApiError(422, 'Amount must be greater than 0');
    }
    if (baseAmount > overview.outstanding_balance) {
      throwApiError(400, 'Payment amount cannot exceed outstanding balance');
    }
    const db = getDb();
    const gstRate = Number(db.settings?.gst_percent ?? 18);
    const gstAmount = Number(((baseAmount * gstRate) / 100).toFixed(2));
    const totalAmount = Number((baseAmount + gstAmount).toFixed(2));
    const orderId = `order_test_${Date.now()}`;

    if (!db.pending_orders) db.pending_orders = {};
    db.pending_orders[orderId] = {
      order_id: orderId,
      base_amount: baseAmount,
      gst_rate: gstRate,
      gst_amount: gstAmount,
      total_amount: totalAmount,
    };
    saveDb(db);

    return {
      order_id: orderId,
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      key_id: 'rzp_test_FirstGearMockKey',
      gst_amount: gstAmount,
      total_amount: totalAmount,
    };
  },

  async verifyRazorpayPayment(payload) {
    await mockDelay(250);
    const db = getDb();
    const token = localStorage.getItem('fg_access_token') || '';
    const userId = Number(token.split(':')[1] || 0);
    const learner = db.learners.find((l) => Number(l.user_id) === userId);
    if (!learner) throwApiError(404, 'Learner profile not found');

    const pending = db.pending_orders?.[payload.razorpay_order_id];
    if (!pending) {
      throwApiError(400, 'Pending Razorpay order not found');
    }

    const payment = {
      id: nextId(db.payments),
      learner_id: learner.id,
      invoice_id: db.invoices.find((i) => Number(i.learner_id) === Number(learner.id))?.id || null,
      amount: Math.round(pending.base_amount * 100),
      gst_rate: pending.gst_rate,
      gst_amount: pending.gst_amount,
      total_amount: pending.total_amount,
      payment_method: 'Razorpay',
      payment_type: 'course_fee',
      payment_date: new Date().toISOString().slice(0, 10),
      status: 'paid',
      reference_no: payload.razorpay_payment_id || `pay_test_${Date.now().toString().slice(-6)}`,
    };
    db.payments.unshift(payment);
    delete db.pending_orders[payload.razorpay_order_id];
    saveDb(db);
    return { status: 'paid', payment_id: payment.id };
  },

  async downloadReceiptPdf(paymentId) {
    await mockDelay(150);
    const db = getDb();
    const pay = db.payments.find((p) => Number(p.id) === Number(paymentId));
    if (!pay) throwApiError(404, 'Payment not found');
    if (pay.status !== 'paid') {
      throwApiError(400, 'Receipt is available only for paid payments');
    }
    const text = `%PDF-1.4\n% FirstGear Mock Receipt #${pay.id}\nDate: ${pay.payment_date}\nMethod: ${pay.payment_method}\nAmount (INR): ${(Number(pay.amount) / 100).toFixed(2)}\n`;
    return new Blob([text], { type: 'application/pdf' });
  },
};
