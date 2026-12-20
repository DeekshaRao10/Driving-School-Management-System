import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCheck, Clock, Wallet, Plus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { lessonsApi } from '../services/api';
import { adminApi } from '../services/adminApi';
import { can } from '../services/roles';
import { ROLES } from '../services/constants';
import { formatRupees, formatDate, formatTime, todayISO } from '../services/format';
import heroInstructors from '../assets/hero-instructors.svg';
import spotEnquiry from '../assets/spot-enquiry.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import ReassignLessons from '../components/common/ReassignLessons';
import Skeleton from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

export default function Instructors() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const isInstructor = user?.role === ROLES.INSTRUCTOR;
  const today = todayISO();

  const [activeTab, setActiveTab] = useTabParam(isInstructor ? 'payroll' : 'instructors');
  const [month, setMonth] = useState(today.slice(0, 7));
  const [payoutOpen, setPayoutOpen] = useState(false);
  const [payoutForm, setPayoutForm] = useState({
    instructor_id: '',
    period_start: `${today.slice(0, 7)}-01`,
    period_end: today,
    per_lesson_rate: '',
  });
  const [reassignOpen, setReassignOpen] = useState(false);

  const { learnerById, vehicleById, instructorById } = useLookups({ includeLearners: isAdmin });

  const instListRes = useFetch(() => adminApi.listInstructors(), [], { enabled: isAdmin });
  const pendingListRes = useFetch(() => adminApi.listPendingInstructors(), [], { enabled: isAdmin });
  const allLessonsRes = useFetch(() => adminApi.listLessons(), [], { enabled: isAdmin });
  const detailRes = useFetch(
    async () => {
      const response = await adminApi.listInstructors();
      return (response.items || []).find((instructor) => Number(instructor.id) === Number(id)) || null;
    },
    [id],
    { enabled: Boolean(id) }
  );
  const detailLessonsRes = useFetch(
    async () => {
      const response = await adminApi.listLessons();
      return {
        ...response,
        items: (response.items || []).filter((lesson) => Number(lesson.instructor_id) === Number(id)),
      };
    },
    [id],
    { enabled: Boolean(id) }
  );
  const payrollRes = useFetch(
    () =>
      isAdmin
        ? adminApi.listInstructorPaymentsForMonth(month)
        : Promise.resolve({ items: [] }),
    [isAdmin, user?.instructor_id, month],
    { enabled: isAdmin }
  );

  const approveMut = useMutation((instId) => adminApi.approveInstructor(instId), {
    successMessage: 'Instructor approved and now bookable!',
    onSuccess: () => {
      instListRes.refetch();
      pendingListRes.refetch();
    },
  });

  const createPayoutMut = useMutation((payload) => adminApi.createInstructorPayment({
    instructor_id: Number(payload.instructor_id),
    period_start: payload.period_start,
    period_end: payload.period_end,
    per_lesson_rate: Number(payload.per_lesson_rate),
  }), {
    successMessage: 'Instructor payout calculated from completed lessons',
    onSuccess: () => {
      setPayoutOpen(false);
      setPayoutForm({
        instructor_id: '',
        period_start: `${today.slice(0, 7)}-01`,
        period_end: today,
        per_lesson_rate: '',
      });
      payrollRes.refetch();
    },
  });

  const markPaidMut = useMutation(
    (payId) => adminApi.updateInstructorPaymentStatus(payId, 'paid'),
    {
      successMessage: 'Instructor payment marked as paid',
      onSuccess: () => payrollRes.refetch(),
    }
  );

  const reassignMut = useMutation(
    async (assignments) => {
      for (const assignment of assignments) {
        await lessonsApi.update(assignment.lesson_id, { instructor_id: assignment.new_instructor_id });
      }
    },
    {
      successMessage: 'Lessons reassigned to available instructors!',
      onSuccess: () => {
        setReassignOpen(false);
        detailLessonsRes.refetch();
      },
    }
  );

  const allInstructors = instListRes.data?.items || [];
  const allLessons = allLessonsRes.data?.items || [];
  const pendingAccounts = pendingListRes.data?.items || [];
  const pendingIds = new Set(pendingAccounts.map((item) => Number(item.instructor_id)));
  const pendingInstructors = pendingAccounts.map((account) => ({
    ...allInstructors.find((instructor) => Number(instructor.id) === Number(account.instructor_id)),
    ...account,
    id: account.instructor_id,
  }));
  const approvedInstructors = allInstructors.filter((instructor) => !pendingIds.has(Number(instructor.id)));
  const payrollItems = payrollRes.data?.items || [];

  // Detail View (/instructors/:id)
  if (id) {
    const inst = detailRes.data;
    const instLessons = detailLessonsRes.data?.items || [];
    const todayScheduled = instLessons.filter(
      (l) => l.lesson_date === today && l.status === 'scheduled'
    );

    if (detailRes.loading) return <Skeleton variant="cards" rows={3} />;
    if (detailRes.error) {
      return <Card><p className="text-sm text-danger">{detailRes.error}</p></Card>;
    }
    if (!inst) {
      return <Card><p className="text-sm text-ink/60">This instructor is not in the backend&apos;s approved instructor list.</p></Card>;
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button size="sm" variant="secondary" onClick={() => navigate('/instructors')}>
            <ArrowLeft className="h-4 w-4" /> Back to Instructors
          </Button>
          {isAdmin && (
            <Button size="sm" variant="primary" onClick={() => setReassignOpen(true)} disabled={!todayScheduled.length}>
              Reassign Today&apos;s Lessons
            </Button>
          )}
        </div>

        <Card title={inst.name} subtitle={`Instructor #${inst.id}`} accent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Phone</p>
              <p className="font-mono font-bold">{inst.phone}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Gender</p>
              <p className="font-bold capitalize">{inst.gender || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Status</p>
              <Badge status={inst.status} className="mt-1" />
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Upcoming & Recent Lessons" accent>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {instLessons.slice(0, 12).map((l) => (
                <div key={l.id} className="flex items-center justify-between rounded-xl border border-ink/12 bg-paper p-3 text-sm">
                  <div>
                    <p className="font-bold">{learnerById[Number(l.learner_id)]?.name || `Learner #${l.learner_id}`}</p>
                    <p className="font-mono text-xs text-ink/70">
                      {formatDate(l.lesson_date)} · {formatTime(l.start_time)} · {vehicleById[Number(l.vehicle_id)]?.vehicle_number}
                    </p>
                  </div>
                  <Badge status={l.status} />
                </div>
              ))}
            </div>
          </Card>

          <Card title="Instructor Data Availability" accent>
            <p className="text-sm leading-6 text-ink/70">
              The current backend provides instructor contact/status records, lesson assignments, approval, and calculated payments.
              It does not expose instructor leave, shift, licence, or hourly-rate records.
            </p>
          </Card>
        </div>

        <Modal open={reassignOpen} onClose={() => setReassignOpen(false)} title={`Reassign ${inst.name}'s Lessons Today`}>
          <ReassignLessons
            mode="instructor"
            affectedLessons={todayScheduled}
            instructors={approvedInstructors.filter((i) => Number(i.id) !== Number(inst.id))}
            learnerById={learnerById}
            loading={reassignMut.loading}
            onCancel={() => setReassignOpen(false)}
            onConfirm={(assignments) => reassignMut.mutate(assignments)}
          />
        </Modal>
      </div>
    );
  }

  const tabs = [
    ...(isAdmin ? [{ key: 'instructors', label: 'Instructors', icon: UserCheck }] : []),
    ...(can(user?.role, 'approve_instructors')
      ? [{ key: 'approvals', label: 'Pending Approvals', icon: Clock, count: pendingInstructors.length }]
      : []),
    { key: 'payroll', label: isInstructor ? 'My Pay' : 'Payroll', icon: Wallet },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={isInstructor ? 'My Pay' : 'Instructors & Payroll'}
        subtitle="Review instructor profiles, pending approvals, lesson-based payments, and payout status."
        illustration={heroInstructors}
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'instructors' && isAdmin && (
        instListRes.loading ? (
          <Skeleton variant="cards" rows={6} />
        ) : instListRes.error ? (
          <Card><p className="text-sm text-danger">{instListRes.error}</p></Card>
        ) : approvedInstructors.length === 0 ? (
          <EmptyState
            title="No instructor profiles yet"
            description="Instructor profiles from the backend will appear here after registration. Pending profiles are listed under Pending Approvals."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {approvedInstructors.map((inst) => (
              <div
                key={inst.id}
                onClick={() => navigate(`/instructors/${inst.id}`)}
                className="nb-card cursor-pointer hover:border-primary/40 hover:-translate-y-0.5 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-paper p-1">
                      <img src={spotEnquiry} alt="" className="h-full w-full object-contain" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-extrabold">{inst.name}</h3>
                      <p className="font-mono text-xs text-ink/70">{inst.phone}</p>
                    </div>
                  </div>
                  <Badge color={inst.status === 'available' ? 'accent' : 'muted'}>
                    {inst.status || 'Active'}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  {inst.gender && <Badge color="info">{inst.gender}</Badge>}
                  <Badge color="muted">Instructor #{inst.id}</Badge>
                </div>
                <div className="flex items-center justify-between pt-2 border-t-2 border-ink/15 text-xs font-bold">
                  <span>
                    {allLessons.filter((lesson) => Number(lesson.instructor_id) === Number(inst.id)).length} lessons assigned
                  </span>
                  <span>View schedule</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'approvals' && isAdmin && (
        pendingListRes.loading ? (
          <Skeleton variant="cards" rows={3} />
        ) : pendingListRes.error ? (
          <Card><p className="text-sm text-danger">{pendingListRes.error}</p></Card>
        ) : pendingInstructors.length === 0 ? (
          <EmptyState
            title="No pending instructor applications"
            description="All submitted instructor profiles have been reviewed."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {pendingInstructors.map((inst) => (
              <Card key={inst.id} title={inst.name} subtitle={`Applied · ${inst.email}`} accent>
                <dl className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Phone</dt>
                    <dd className="font-mono font-bold">{inst.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Gender</dt>
                    <dd className="font-bold capitalize">{inst.gender}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Vehicles</dt>
                    <dd className="font-bold capitalize">{(inst.vehicle_types || []).join(', ') || 'Not provided'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Instructor ID</dt>
                    <dd className="font-mono font-bold">{inst.instructor_id}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="accent"
                    loading={approveMut.loading}
                    onClick={() => approveMut.mutate(inst.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {activeTab === 'payroll' && (
        <div className="space-y-4">
          {!isAdmin && (
            <Card>
              <p className="text-sm text-ink/70">
                Instructor payment records are currently available to administrators only; the backend does not expose a self-service instructor payroll endpoint.
              </p>
            </Card>
          )}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Input
              label="Payroll Month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              wrapperClass="max-w-[200px]"
            />
            {isAdmin && (
              <Button variant="primary" onClick={() => setPayoutOpen(true)}>
                <Plus className="h-4 w-4" /> Calculate Payout
              </Button>
            )}
          </div>
          {payrollRes.loading ? (
            <Skeleton rows={5} />
          ) : isAdmin && payrollRes.error ? (
            <Card><p className="text-sm text-danger">{payrollRes.error}</p></Card>
          ) : (
            <Table
              data={payrollItems.map((payment) => ({
                ...payment,
                instructor_name: instructorById[Number(payment.instructor_id)]?.name || `Instructor #${payment.instructor_id}`,
              }))}
              columns={[
                ...(!isInstructor
                  ? [{ key: 'instructor_name', label: 'Instructor', sortable: true }]
                  : []),
                { key: 'period_start', label: 'Period Start', render: (r) => <span className="font-mono">{formatDate(r.period_start)}</span> },
                { key: 'period_end', label: 'Period End', render: (r) => <span className="font-mono">{formatDate(r.period_end)}</span> },
                { key: 'completed_lessons', label: 'Completed Lessons', sortable: true },
                { key: 'per_lesson_rate', label: 'Rate / Lesson', render: (r) => <span className="font-mono">{formatRupees(r.per_lesson_rate)}</span> },
                { key: 'amount', label: 'Total Pay', sortable: true, render: (r) => <span className="font-mono font-extrabold">{formatRupees(r.amount)}</span> },
                { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
                ...(isAdmin
                  ? [
                      {
                        key: 'action',
                        label: 'Action',
                        render: (r) =>
                          r.status !== 'paid' ? (
                            <Button
                              size="sm"
                              variant="accent"
                              loading={markPaidMut.loading}
                              onClick={() => markPaidMut.mutate(r.id)}
                            >
                              Mark Paid
                            </Button>
                          ) : (
                            <span className="text-xs font-bold text-ink/50">Settled</span>
                          ),
                      },
                    ]
                  : []),
              ]}
            />
          )}
        </div>
      )}

      <Modal open={payoutOpen} onClose={() => setPayoutOpen(false)} title="Calculate Instructor Payout">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            createPayoutMut.mutate(payoutForm);
          }}
          className="space-y-4"
        >
          <Select
            label="Instructor"
            required
            value={payoutForm.instructor_id}
            onChange={(event) => setPayoutForm((current) => ({ ...current, instructor_id: event.target.value }))}
            options={approvedInstructors.map((instructor) => ({
              value: String(instructor.id),
              label: instructor.name,
            }))}
            placeholder="Select instructor"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Period Start"
              type="date"
              required
              value={payoutForm.period_start}
              onChange={(event) => setPayoutForm((current) => ({ ...current, period_start: event.target.value }))}
            />
            <Input
              label="Period End"
              type="date"
              required
              value={payoutForm.period_end}
              onChange={(event) => setPayoutForm((current) => ({ ...current, period_end: event.target.value }))}
            />
          </div>
          <Input
            label="Rate per Completed Lesson (₹)"
            type="number"
            min="0.01"
            step="0.01"
            required
            value={payoutForm.per_lesson_rate}
            onChange={(event) => setPayoutForm((current) => ({ ...current, per_lesson_rate: event.target.value }))}
          />
          <p className="text-xs text-ink/60">
            The backend calculates the payout from completed lessons within the selected period.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setPayoutOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={createPayoutMut.loading}>Calculate</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
