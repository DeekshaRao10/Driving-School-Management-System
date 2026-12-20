import { useState, useMemo, useEffect } from 'react';
import {
  IndianRupee,
  FileText,
  AlertCircle,
  Plus,
  Download,
  ExternalLink,
  CreditCard,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { paymentsApi, getApiErrorMessage } from '../services/api';
import { can } from '../services/roles';
import { ROLES, PAYMENT_METHODS, PAYMENT_TYPES } from '../services/constants';
import { formatINR, formatRupees, formatDate, titleCase } from '../services/format';
import heroPayments from '../assets/hero-payments.svg';
import spotRupee from '../assets/spot-rupee.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Select from '../components/common/Select';
import Input from '../components/common/Input';
import DateRangePicker from '../components/common/DateRangePicker';
import Modal from '../components/common/Modal';
import PaymentForm from '../components/common/PaymentForm';
import InvoiceView from '../components/common/InvoiceView';
import Skeleton from '../components/common/Skeleton';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector('script[data-razorpay-checkout="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpayCheckout = 'true';
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Payments() {
  const { user } = useAuth();
  const isAdmin = can(user?.role, 'manage_payments');
  const isStudent = user?.role === ROLES.STUDENT;
  const [activeTab, setActiveTab] = useTabParam('payments');
  const { learners, settings } = useLookups({ includeLearners: isAdmin });

  const [methodFilter, setMethodFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [range, setRange] = useState({ from: '', to: '' });
  const [payOpen, setPayOpen] = useState(false);
  const [payLearnerId, setPayLearnerId] = useState(null);
  const [viewInvoice, setViewInvoice] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);

  // Student Razorpay checkout state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [payAmountInput, setPayAmountInput] = useState('');
  const [pendingOrder, setPendingOrder] = useState(null);
  const [checkoutStatus, setCheckoutStatus] = useState('idle'); // idle | creating | open | verifying | dismissed | error
  const [checkoutError, setCheckoutError] = useState('');

  // Admin queries
  const paymentsRes = useFetch(
    () =>
      paymentsApi.list({
        payment_method: methodFilter || undefined,
        payment_type: typeFilter || undefined,
        from: range.from || undefined,
        to: range.to || undefined,
      }),
    [methodFilter, typeFilter, range.from, range.to],
    { enabled: isAdmin }
  );
  const invoicesRes = useFetch(() => paymentsApi.listInvoices(), [], { enabled: isAdmin });
  const duesRes = useFetch(() => paymentsApi.listDues(), [], { enabled: isAdmin });

  // Student overview query (contract: GET /student/payment-overview)
  const overviewRes = useFetch(() => paymentsApi.getStudentOverview(), [], { enabled: isStudent });

  const createPayMut = useMutation((payload) => paymentsApi.create(payload), {
    successMessage: 'Payment recorded!',
    onSuccess: () => {
      setPayOpen(false);
      setPayLearnerId(null);
      paymentsRes.refetch();
      invoicesRes.refetch();
      if (isAdmin) duesRes.refetch();
    },
  });

  useEffect(() => {
    return () => {
      if (pdfPreview?.url) URL.revokeObjectURL(pdfPreview.url);
    };
  }, [pdfPreview]);

  const closePdfPreview = () => {
    setPdfPreview(null);
  };

  const handleDownloadPdf = async (paymentId) => {
    setDownloadingId(paymentId);
    try {
      const result = await paymentsApi.downloadReceiptPdf(paymentId, { isStudent });
      if (result?.blob) {
        const url = URL.createObjectURL(result.blob);
        setPdfPreview({ url, filename: result.filename || `FirstGear-Receipt-${paymentId}.pdf` });
      }
      toast.success('Receipt PDF downloaded');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not download PDF receipt'));
    } finally {
      setDownloadingId(null);
    }
  };

  const launchCheckout = async (order) => {
    if (!order?.key_id?.startsWith('rzp_test_')) {
      setCheckoutStatus('error');
      setCheckoutError('Blocked: backend must return a Razorpay test key beginning with rzp_test_.');
      return;
    }

    if (USE_MOCKS) {
      setCheckoutStatus('open');
      return;
    }

    const loaded = await loadRazorpayCheckout();
    if (!loaded || !window.Razorpay) {
      setCheckoutStatus('error');
      setCheckoutError('Unable to load Razorpay Checkout SDK. Check your network and retry.');
      return;
    }

    setCheckoutStatus('open');
    const rzp = new window.Razorpay({
      key: order.key_id,
      amount: order.amount,
      currency: order.currency || 'INR',
      order_id: order.order_id,
      name: 'FirstGear Driving School',
      description: 'Tuition Payment',
      prefill: {
        name: user?.full_name || '',
        email: user?.email || '',
        contact: user?.phone || '',
      },
      handler: async (rzpResponse) => {
        setCheckoutStatus('verifying');
        setCheckoutError('');
        try {
          await paymentsApi.verifyRazorpayPayment({
            razorpay_order_id: rzpResponse.razorpay_order_id,
            razorpay_payment_id: rzpResponse.razorpay_payment_id,
            razorpay_signature: rzpResponse.razorpay_signature,
          });
          toast.success('Payment verified and recorded!');
          setPendingOrder(null);
          setCheckoutStatus('idle');
          setCheckoutOpen(false);
          overviewRes.refetch();
        } catch (err) {
          setCheckoutStatus('error');
          setCheckoutError(
            getApiErrorMessage(err, 'Payment captured in popup, but backend verification failed.')
          );
        }
      },
      modal: {
        ondismiss: () => {
          setCheckoutStatus('dismissed');
        },
      },
    });
    rzp.on('payment.failed', (resp) => {
      setCheckoutStatus('error');
      setCheckoutError(resp?.error?.description || 'Razorpay payment failed. You can retry.');
    });
    rzp.open();
  };

  const handleStartPayment = async (e) => {
    e.preventDefault();
    setCheckoutError('');
    const amt = Number(payAmountInput);
    const outstanding = Number(overviewRes.data?.outstanding_balance || 0);
    if (!amt || amt <= 0) {
      setCheckoutError('Enter a valid base amount greater than 0.');
      return;
    }
    if (amt > outstanding) {
      setCheckoutError(`Amount cannot exceed your outstanding balance (${formatRupees(outstanding)}).`);
      return;
    }

    setCheckoutStatus('creating');
    try {
      const order = await paymentsApi.createRazorpayOrder(amt);
      setPendingOrder(order);
      await launchCheckout(order);
    } catch (err) {
      setCheckoutStatus('error');
      setCheckoutError(getApiErrorMessage(err, 'Could not create Razorpay order'));
    }
  };

  const handleMockConfirmPayment = async () => {
    if (!pendingOrder) return;
    setCheckoutStatus('verifying');
    setCheckoutError('');
    try {
      await paymentsApi.verifyRazorpayPayment({
        razorpay_order_id: pendingOrder.order_id,
        razorpay_payment_id: `pay_test_${Date.now().toString().slice(-6)}`,
        razorpay_signature: 'mock_test_signature',
      });
      toast.success('Payment verified and recorded!');
      setPendingOrder(null);
      setCheckoutStatus('idle');
      setCheckoutOpen(false);
      overviewRes.refetch();
    } catch (err) {
      setCheckoutStatus('error');
      setCheckoutError(getApiErrorMessage(err, 'Verification failed'));
    }
  };

  const tabs = isStudent
    ? [{ key: 'payments', label: 'Payment Overview & Receipts', icon: IndianRupee }]
    : [
        { key: 'payments', label: 'Payments & Receipts', icon: IndianRupee },
        { key: 'invoices', label: 'Invoices (GST)', icon: FileText },
        {
          key: 'dues',
          label: 'Dues',
          icon: AlertCircle,
          count: (duesRes.data?.items || []).length,
        },
      ];

  const invoices = useMemo(() => invoicesRes.data?.items || [], [invoicesRes.data]);
  const overview = overviewRes.data;
  const studentPayments = overview?.payments || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isStudent ? 'Bills & Payments' : 'Payments, GST Invoices & Dues'}
        subtitle={
          isStudent
            ? 'View your fee summary, complete Razorpay test checkout, and download GST PDF receipts.'
            : 'Manage learner payments, GST invoices, pending dues, and downloadable PDF receipts.'
        }
        illustration={heroPayments}
        actions={
          isAdmin ? (
            <Button
              variant="primary"
              onClick={() => {
                setPayLearnerId(null);
                setPayOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Record Payment
            </Button>
          ) : (
            isStudent &&
            Number(overview?.outstanding_balance || 0) > 0 && (
              <Button
                variant="primary"
                onClick={() => {
                  setPayAmountInput(String(overview.outstanding_balance));
                  setCheckoutError('');
                  setCheckoutStatus(pendingOrder ? 'dismissed' : 'idle');
                  setCheckoutOpen(true);
                }}
              >
                <CreditCard className="h-4 w-4" /> Pay Online (Razorpay)
              </Button>
            )
          )
        }
      />

      {isStudent && overview && (
        <div className="nb-card bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-ink/10 bg-paper p-1.5">
              <img src={spotRupee} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase">Fee Overview (Base Tuition)</p>
              <p className="text-sm font-bold mt-1">
                Total Fee: <span className="font-mono">{formatRupees(overview.total_fee)}</span> · Paid:{' '}
                <span className="font-mono text-accent">{formatRupees(overview.total_paid)}</span> · Outstanding:{' '}
                <span className="font-mono text-danger">{formatRupees(overview.outstanding_balance)}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={overview.outstanding_balance === 0 ? 'accent' : 'warn'}>
              {overview.outstanding_balance === 0 ? 'Fully Paid ✓' : 'Balance Due'}
            </Badge>
            {overview.outstanding_balance > 0 && (
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  setPayAmountInput(String(overview.outstanding_balance));
                  setCheckoutError('');
                  setCheckoutStatus(pendingOrder ? 'dismissed' : 'idle');
                  setCheckoutOpen(true);
                }}
              >
                <CreditCard className="h-3.5 w-3.5" /> Pay Now
              </Button>
            )}
          </div>
        </div>
      )}

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'payments' && isStudent && (
        overviewRes.loading ? (
          <Skeleton rows={5} />
        ) : (
          <Table
            data={studentPayments}
            columns={[
              {
                key: 'payment_date',
                label: 'Date',
                sortable: true,
                render: (r) => <span className="font-mono text-xs">{formatDate(r.payment_date)}</span>,
              },
              {
                key: 'amount',
                label: 'Base Amount',
                sortable: true,
                render: (r) => <span className="font-mono font-bold">{formatRupees(r.amount)}</span>,
              },
              {
                key: 'gst_amount',
                label: 'GST',
                render: (r) => (
                  <span className="font-mono text-xs">
                    {r.gst_rate ?? 0}% ({formatRupees(r.gst_amount)})
                  </span>
                ),
              },
              {
                key: 'total_amount',
                label: 'Total Paid',
                sortable: true,
                render: (r) => <span className="font-mono font-extrabold">{formatRupees(r.total_amount)}</span>,
              },
              {
                key: 'payment_method',
                label: 'Method',
                render: (r) => <Badge color="info">{r.payment_method}</Badge>,
              },
              { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
              {
                key: 'receipt',
                label: 'Receipt PDF',
                render: (r) =>
                  r.status === 'paid' ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={downloadingId === r.id}
                      onClick={() => handleDownloadPdf(r.id)}
                    >
                      <Download className="h-3.5 w-3.5" /> Receipt PDF
                    </Button>
                  ) : (
                    <span className="text-xs font-semibold text-ink/45">Pending</span>
                  ),
              },
            ]}
          />
        )
      )}

      {activeTab === 'payments' && isAdmin && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <Select
              label="Method"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              placeholder="All methods"
              options={PAYMENT_METHODS.map((m) => ({ value: m.key, label: m.label }))}
              wrapperClass="min-w-[140px]"
            />
            <Select
              label="Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              placeholder="All types"
              options={PAYMENT_TYPES.map((t) => ({ value: t.key, label: t.label }))}
              wrapperClass="min-w-[160px]"
            />
            <DateRangePicker from={range.from} to={range.to} onChange={setRange} />
          </div>

          {paymentsRes.loading ? (
            <Skeleton rows={5} />
          ) : (
            <Table
              data={paymentsRes.data?.items || []}
              columns={[
                { key: 'payment_date', label: 'Date', sortable: true, render: (r) => <span className="font-mono text-xs">{formatDate(r.payment_date)}</span> },
                { key: 'learner_name', label: 'Learner', sortable: true },
                { key: 'payment_type', label: 'Type', render: (r) => titleCase(r.payment_type) },
                { key: 'payment_method', label: 'Method', render: (r) => <Badge color="info">{r.payment_method}</Badge> },
                { key: 'amount', label: 'Amount', sortable: true, render: (r) => <span className="font-mono font-extrabold">{formatINR(r.amount)}</span> },
                { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
                {
                  key: 'actions',
                  label: 'Receipt PDF',
                  render: (r) =>
                    r.status === 'paid' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        loading={downloadingId === r.id}
                        onClick={() => handleDownloadPdf(r.id)}
                      >
                        <Download className="h-3.5 w-3.5" /> Receipt PDF
                      </Button>
                    ) : (
                      <span className="text-xs font-semibold text-ink/45">Pending</span>
                    ),
                },
              ]}
            />
          )}
        </div>
      )}

      {activeTab === 'invoices' && isAdmin && (
        invoicesRes.loading ? (
          <Skeleton rows={4} />
        ) : (
          <Table
            data={invoices}
            columns={[
              { key: 'invoice_no', label: 'Invoice #', render: (r) => <span className="font-mono font-bold">{r.invoice_no}</span> },
              { key: 'learner_name', label: 'Learner', sortable: true },
              { key: 'subtotal', label: 'Tuition', render: (r) => <span className="font-mono">{formatINR(r.subtotal)}</span> },
              { key: 'gst_amount', label: 'GST', render: (r) => <span className="font-mono">{formatINR(r.gst_amount)}</span> },
              { key: 'govt_fees', label: 'Govt Fees (0% GST)', render: (r) => <span className="font-mono">{formatINR(r.govt_fees)}</span> },
              { key: 'total', label: 'Total', render: (r) => <span className="font-mono font-extrabold">{formatINR(r.total)}</span> },
              {
                key: 'balance',
                label: 'Balance',
                render: (r) => (
                  <span className={`font-mono font-extrabold ${r.balance > 0 ? 'text-danger' : 'text-ink'}`}>
                    {formatINR(r.balance)}
                  </span>
                ),
              },
              {
                key: 'view',
                label: 'Action',
                render: (r) => (
                  <Button size="sm" variant="primary" onClick={() => setViewInvoice(r)}>
                    View GST Bill
                  </Button>
                ),
              },
            ]}
          />
        )
      )}

      {activeTab === 'dues' && isAdmin && (
        duesRes.loading ? (
          <Skeleton rows={4} />
        ) : (
          <Table
            data={duesRes.data?.items || []}
            keyField="invoice_id"
            columns={[
              { key: 'learner_name', label: 'Learner', sortable: true },
              { key: 'learner_phone', label: 'Phone', render: (r) => <span className="font-mono text-xs">{r.learner_phone}</span> },
              { key: 'invoice_no', label: 'Invoice', render: (r) => <span className="font-mono text-xs">{r.invoice_no}</span> },
              { key: 'issued_at', label: 'Since', render: (r) => <span className="font-mono text-xs">{formatDate(r.issued_at)}</span> },
              {
                key: 'due_before_test',
                label: 'Priority',
                render: (r) =>
                  r.due_before_test ? (
                    <Badge color="danger">Due Before Test ({formatDate(r.test_date)})</Badge>
                  ) : (
                    <Badge color="warn">Balance Pending</Badge>
                  ),
              },
              {
                key: 'balance',
                label: 'Balance Due',
                sortable: true,
                render: (r) => <span className="font-mono font-extrabold text-danger">{formatINR(r.balance)}</span>,
              },
              {
                key: 'collect',
                label: 'Action',
                render: (r) => (
                  <Button
                    size="sm"
                    variant="accent"
                    onClick={() => {
                      setPayLearnerId(r.learner_id);
                      setPayOpen(true);
                    }}
                  >
                    Collect
                  </Button>
                ),
              },
            ]}
          />
        )
      )}

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Record Payment">
        <PaymentForm
          learners={learners}
          defaultLearnerId={payLearnerId}
          loading={createPayMut.loading}
          onCancel={() => setPayOpen(false)}
          onSubmit={(vals) => createPayMut.mutate(vals)}
        />
      </Modal>

      <Modal open={Boolean(viewInvoice)} onClose={() => setViewInvoice(null)} title="GST Tax Invoice" size="lg">
        <InvoiceView invoice={viewInvoice} settings={settings} />
      </Modal>

      <Modal
        open={Boolean(pdfPreview)}
        onClose={closePdfPreview}
        title="Receipt PDF"
        subtitle={pdfPreview?.filename}
        size="lg"
      >
        {pdfPreview && (
          <div className="space-y-4">
            <iframe
              src={pdfPreview.url}
              title={pdfPreview.filename}
              className="w-full h-[500px] rounded-2xl border border-ink/15 bg-white"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink/60">
                If your browser downloads PDFs instead of previewing inline, check your Downloads folder or open it in a new tab.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={pdfPreview.url}
                  download={pdfPreview.filename}
                  className="nb-btn bg-card text-ink border-ink/20 hover:bg-muted/60 px-3.5 py-1.5 text-xs min-h-[36px]"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </a>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => window.open(pdfPreview.url, '_blank', 'noopener,noreferrer')}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open in New Tab
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Student Razorpay Test Checkout Modal */}
      <Modal
        open={checkoutOpen}
        onClose={() => {
          if (checkoutStatus !== 'verifying') setCheckoutOpen(false);
        }}
        title="Pay Online via Razorpay (Test Mode)"
        subtitle={`Outstanding balance: ${formatRupees(overview?.outstanding_balance || 0)}`}
        size="sm"
      >
        <div className="space-y-4">
          {checkoutError && (
            <div className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-xs font-bold text-danger">
              {checkoutError}
            </div>
          )}

          {checkoutStatus === 'dismissed' && (
            <div className="rounded-2xl border border-warn/40 bg-warn/15 p-3 text-xs font-semibold text-ink space-y-2">
              <p>Razorpay checkout was dismissed before completion. Your pending order can still be retried.</p>
              {pendingOrder && (
                <Button size="sm" variant="primary" onClick={() => launchCheckout(pendingOrder)}>
                  <RefreshCw className="h-3.5 w-3.5" /> Retry Pending Order ({pendingOrder.order_id})
                </Button>
              )}
            </div>
          )}

          {checkoutStatus === 'verifying' && (
            <div className="rounded-2xl border border-primary/25 bg-blush/50 p-4 text-center text-sm font-bold text-primary">
              Verifying payment signature with server...
            </div>
          )}

          {pendingOrder && (
            <div className="rounded-2xl border border-ink/12 bg-paper p-3.5 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-ink/65">Order ID</span>
                <span className="font-mono font-bold">{pendingOrder.order_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink/65">GST (from server)</span>
                <span className="font-mono font-bold">{formatRupees(pendingOrder.gst_amount)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold pt-1 border-t border-ink/10">
                <span>Total Checkout</span>
                <span className="font-mono text-primary">{formatRupees(pendingOrder.total_amount)}</span>
              </div>
            </div>
          )}

          {USE_MOCKS && checkoutStatus === 'open' && pendingOrder ? (
            <div className="rounded-2xl border border-primary/30 bg-blush/40 p-4 space-y-3">
              <p className="text-xs font-extrabold uppercase text-primary">
                Mock Razorpay Test Popup ({pendingOrder.key_id})
              </p>
              <p className="text-xs font-medium text-ink/75">
                Charging {formatINR(pendingOrder.amount)} ({pendingOrder.currency}) for {pendingOrder.order_id}.
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="accent" onClick={handleMockConfirmPayment}>
                  Simulate Test Payment Success
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setCheckoutStatus('dismissed')}>
                  Dismiss
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStartPayment} className="space-y-4">
              <Input
                label="Base Payment Amount Before GST (₹)"
                type="number"
                step="0.01"
                min="1"
                max={overview?.outstanding_balance || undefined}
                required
                value={payAmountInput}
                onChange={(e) => setPayAmountInput(e.target.value)}
                disabled={checkoutStatus === 'creating' || checkoutStatus === 'verifying'}
              />
              <p className="text-[11px] font-medium text-ink/60">
                Backend calculates applicable GST on top of this base amount before launching Razorpay Checkout.
              </p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setCheckoutOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={checkoutStatus === 'creating'}
                  disabled={checkoutStatus === 'verifying'}
                >
                  Proceed to Razorpay
                </Button>
              </div>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
}
