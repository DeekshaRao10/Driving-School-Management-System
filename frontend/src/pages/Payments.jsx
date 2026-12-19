import { useState, useMemo } from 'react';
import { IndianRupee, FileText, AlertCircle, Plus, Receipt } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { paymentsApi } from '../services/api';
import { can } from '../services/roles';
import { ROLES, PAYMENT_METHODS, PAYMENT_TYPES } from '../services/constants';
import { formatINR, formatDate, titleCase } from '../services/format';
import heroPayments from '../assets/hero-payments.svg';
import spotRupee from '../assets/spot-rupee.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Select from '../components/common/Select';
import DateRangePicker from '../components/common/DateRangePicker';
import Modal from '../components/common/Modal';
import PaymentForm from '../components/common/PaymentForm';
import InvoiceView from '../components/common/InvoiceView';
import ReceiptView from '../components/common/ReceiptView';
import Skeleton from '../components/common/Skeleton';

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
  const [viewReceipt, setViewReceipt] = useState(null);

  const paymentsRes = useFetch(
    () =>
      paymentsApi.list({
        learner_id: isStudent ? user.learner_id : undefined,
        payment_method: methodFilter || undefined,
        payment_type: typeFilter || undefined,
        from: range.from || undefined,
        to: range.to || undefined,
      }),
    [isStudent, user?.learner_id, methodFilter, typeFilter, range.from, range.to]
  );

  const invoicesRes = useFetch(
    () => paymentsApi.listInvoices({ learner_id: isStudent ? user.learner_id : undefined }),
    [isStudent, user?.learner_id]
  );

  const duesRes = useFetch(() => paymentsApi.listDues(), [], { enabled: isAdmin });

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

  const tabs = [
    { key: 'payments', label: 'Payments & Receipts', icon: IndianRupee },
    { key: 'invoices', label: 'Invoices (GST)', icon: FileText },
    ...(isAdmin
      ? [{ key: 'dues', label: 'Dues', icon: AlertCircle, count: (duesRes.data?.items || []).length }]
      : []),
  ];

  const invoices = useMemo(() => invoicesRes.data?.items || [], [invoicesRes.data]);
  const totalBilled = useMemo(() => invoices.reduce((s, i) => s + i.total, 0), [invoices]);
  const totalPaid = useMemo(() => invoices.reduce((s, i) => s + i.paid, 0), [invoices]);
  const totalBalance = useMemo(() => invoices.reduce((s, i) => s + i.balance, 0), [invoices]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={isStudent ? 'Bills & Payments' : 'Payments, GST Invoices & Dues'}
        subtitle="18% GST on tuition fees; government RTO fees shown separately with zero GST."
        illustration={heroPayments}
        actions={
          isAdmin && (
            <Button
              variant="primary"
              onClick={() => {
                setPayLearnerId(null);
                setPayOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> Record Payment
            </Button>
          )
        }
      />

      {isStudent && invoices.length > 0 && (
        <div className="nb-card bg-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-ink/10 bg-paper p-1.5">
              <img src={spotRupee} alt="" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase">Payment Plan (50% Joining / 50% Before RTO Test)</p>
              <p className="text-sm font-bold mt-1">
                Total: <span className="font-mono">{formatINR(totalBilled)}</span> · Paid:{' '}
                <span className="font-mono">{formatINR(totalPaid)}</span> · Due:{' '}
                <span className="font-mono text-danger">{formatINR(totalBalance)}</span>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge color={totalPaid >= totalBilled / 2 ? 'accent' : 'warn'}>
              50% Joining {totalPaid >= totalBilled / 2 ? '✓' : 'Pending'}
            </Badge>
            <Badge color={totalBalance === 0 ? 'accent' : 'warn'}>
              50% Before Test {totalBalance === 0 ? '✓' : 'Due'}
            </Badge>
          </div>
        </div>
      )}

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'payments' && (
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
                  label: 'Receipt',
                  render: (r) => (
                    <Button size="sm" variant="secondary" onClick={() => setViewReceipt(r)}>
                      <Receipt className="h-3.5 w-3.5" /> Receipt
                    </Button>
                  ),
                },
              ]}
            />
          )}
        </div>
      )}

      {activeTab === 'invoices' && (
        invoicesRes.loading ? (
          <Skeleton rows={4} />
        ) : (
          <Table
            data={invoices}
            columns={[
              { key: 'invoice_no', label: 'Invoice #', render: (r) => <span className="font-mono font-bold">{r.invoice_no}</span> },
              { key: 'learner_name', label: 'Learner', sortable: true },
              { key: 'subtotal', label: 'Tuition', render: (r) => <span className="font-mono">{formatINR(r.subtotal)}</span> },
              { key: 'gst_amount', label: 'GST (18%)', render: (r) => <span className="font-mono">{formatINR(r.gst_amount)}</span> },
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

      <Modal open={Boolean(viewReceipt)} onClose={() => setViewReceipt(null)} title="Payment Receipt" size="md">
        <ReceiptView payment={viewReceipt} settings={settings} />
      </Modal>
    </div>
  );
}
