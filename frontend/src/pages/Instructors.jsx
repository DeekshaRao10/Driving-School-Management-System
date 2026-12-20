import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserCheck, Clock, Wallet, Plus, ArrowLeft, CheckCircle2, XCircle, CalendarOff } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { instructorsApi, lessonsApi, payrollApi } from '../services/api';
import { useNotifications } from '../context/NotificationContext';
import { can } from '../services/roles';
import { ROLES } from '../services/constants';
import { formatINR, formatDate, formatTime, todayISO, toPaise } from '../services/format';
import heroInstructors from '../assets/hero-instructors.svg';
import spotEnquiry from '../assets/spot-enquiry.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import Textarea from '../components/common/Textarea';
import ReassignLessons from '../components/common/ReassignLessons';
import Skeleton from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

export default function Instructors() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refresh: refreshNotifications } = useNotifications();
  const isAdmin = user?.role === ROLES.ADMIN;
  const isInstructor = user?.role === ROLES.INSTRUCTOR;
  const today = todayISO();

  const [activeTab, setActiveTab] = useTabParam(isInstructor ? 'payroll' : 'instructors');
  const [month, setMonth] = useState(today.slice(0, 7));
  const [addOpen, setAddOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [newInst, setNewInst] = useState({
    name: '',
    phone: '',
    email: '',
    gender: 'male',
    shift: 'morning',
    vehicle_types: ['car'],
    hourly_rate_rupees: 250,
  });
  const [leaveForm, setLeaveForm] = useState({ start_date: today, end_date: today, reason: '' });

  const { learnerById, vehicleById } = useLookups({ includeLearners: isAdmin });

  const instListRes = useFetch(() => instructorsApi.list({ include_all: true }), []);
  const detailRes = useFetch(() => instructorsApi.get(id), [id], { enabled: Boolean(id) });
  const detailLessonsRes = useFetch(
    () => lessonsApi.list({ instructor_id: id }),
    [id],
    { enabled: Boolean(id) }
  );
  const payrollRes = useFetch(
    () =>
      isAdmin
        ? payrollApi.list({ month })
        : payrollApi.getInstructor(user.instructor_id, { month }),
    [isAdmin, user?.instructor_id, month],
    { enabled: Boolean(isAdmin || user?.instructor_id) }
  );

  const approveMut = useMutation((instId) => instructorsApi.approve(instId), {
    successMessage: 'Instructor approved and now bookable!',
    onSuccess: () => {
      instListRes.refetch();
      refreshNotifications();
    },
  });

  const rejectMut = useMutation(({ instId, reason }) => instructorsApi.reject(instId, reason), {
    successMessage: 'Instructor application rejected',
    onSuccess: () => {
      setRejectTarget(null);
      setRejectReason('');
      instListRes.refetch();
      refreshNotifications();
    },
  });

  const createInstMut = useMutation(
    (payload) =>
      instructorsApi.create({
        ...payload,
        hourly_rate: toPaise(payload.hourly_rate_rupees),
      }),
    {
      successMessage: 'Instructor added',
      onSuccess: () => {
        setAddOpen(false);
        instListRes.refetch();
      },
    }
  );

  const markPaidMut = useMutation((payId) => payrollApi.update(payId, { status: 'paid' }), {
    successMessage: 'Payroll marked as paid',
    onSuccess: () => payrollRes.refetch(),
  });

  const addLeaveMut = useMutation(
    ({ instId, payload }) => instructorsApi.addLeave(instId, payload),
    {
      successMessage: 'Leave recorded',
      onSuccess: () => {
        setLeaveOpen(false);
        detailRes.refetch();
        instListRes.refetch();
      },
    }
  );

  const reassignMut = useMutation(
    async (assignments) => {
      for (const a of assignments) {
        await lessonsApi.update(a.lesson_id, { instructor_id: a.new_instructor_id });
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
  const approvedInstructors = allInstructors.filter((i) => i.approval_status === 'approved');
  const pendingInstructors = allInstructors.filter((i) => i.approval_status === 'pending');

  // Detail View (/instructors/:id)
  if (id) {
    const inst = detailRes.data;
    const instLessons = detailLessonsRes.data?.items || [];
    const todayScheduled = instLessons.filter(
      (l) => l.lesson_date === today && l.status === 'scheduled'
    );

    if (detailRes.loading) return <Skeleton variant="cards" rows={3} />;
    if (!inst) return null;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button size="sm" variant="secondary" onClick={() => navigate('/instructors')}>
            <ArrowLeft className="h-4 w-4" /> Back to Instructors
          </Button>
          {isAdmin && (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="warn"
                onClick={async () => {
                  await addLeaveMut.mutate({
                    instId: inst.id,
                    payload: { start_date: today, end_date: today, reason: 'Sick leave today' },
                  });
                  setReassignOpen(true);
                }}
              >
                <CalendarOff className="h-4 w-4" /> Mark Sick Today & Reassign
              </Button>
              <Button size="sm" variant="primary" onClick={() => setLeaveOpen(true)}>
                Add Leave
              </Button>
            </div>
          )}
        </div>

        <Card title={inst.name} subtitle={`${inst.shift} shift · ${formatINR(inst.hourly_rate)}/hr`} accent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Phone & Email</p>
              <p className="font-mono font-bold">{inst.phone}</p>
              <p className="text-xs">{inst.email}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Licence & Exp</p>
              <p className="font-mono font-bold">{inst.licence_number || '—'}</p>
              <p className="text-xs">{inst.experience_years || 0} years</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">Vehicles & Status</p>
              <p className="font-bold capitalize">{(inst.vehicle_types || []).join(', ')}</p>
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

          <Card title="Leave Calendar" accent>
            {(inst.leaves || []).length === 0 ? (
              <p className="text-sm text-ink/60">No leaves recorded.</p>
            ) : (
              <div className="space-y-2">
                {inst.leaves.map((lv) => (
                  <div key={lv.id} className="flex items-center justify-between rounded-xl border border-ink/12 bg-paper p-3 text-sm">
                    <div>
                      <p className="font-mono font-bold">
                        {formatDate(lv.start_date)} → {formatDate(lv.end_date)}
                      </p>
                      <p className="text-xs text-ink/70">{lv.reason}</p>
                    </div>
                    <Badge status={lv.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Modal open={leaveOpen} onClose={() => setLeaveOpen(false)} title="Record Instructor Leave" size="sm">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addLeaveMut.mutate({ instId: inst.id, payload: leaveForm });
            }}
            className="space-y-4"
          >
            <Input label="Start Date" type="date" value={leaveForm.start_date} onChange={(e) => setLeaveForm((p) => ({ ...p, start_date: e.target.value }))} required />
            <Input label="End Date" type="date" value={leaveForm.end_date} onChange={(e) => setLeaveForm((p) => ({ ...p, end_date: e.target.value }))} required />
            <Textarea label="Reason" value={leaveForm.reason} onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setLeaveOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" loading={addLeaveMut.loading}>Save Leave</Button>
            </div>
          </form>
        </Modal>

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
        title={isInstructor ? 'My Pay & Leave' : 'Instructors & Payroll'}
        subtitle="Manage driving instructors, approvals, shifts, sick-day reassignment and monthly pay."
        illustration={heroInstructors}
        actions={
          isAdmin && (
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Add Instructor
            </Button>
          )
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'instructors' && isAdmin && (
        instListRes.loading ? (
          <Skeleton variant="cards" rows={6} />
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
                  <Badge color={inst.on_leave_today ? 'warn' : inst.status === 'available' ? 'accent' : 'muted'}>
                    {inst.on_leave_today ? 'On Leave' : inst.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <Badge color="lilac">{inst.shift} shift</Badge>
                  <Badge color="info">{inst.gender}</Badge>
                  <Badge color="muted">{(inst.vehicle_types || []).join(' / ')}</Badge>
                </div>
                <div className="flex items-center justify-between pt-2 border-t-2 border-ink/15 text-xs font-bold">
                  <span>{inst.lessons_today} lessons today</span>
                  <span className="font-mono">{formatINR(inst.hourly_rate)}/hr</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {activeTab === 'approvals' && isAdmin && (
        pendingInstructors.length === 0 ? (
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
                    <dt className="text-xs font-bold uppercase text-ink/60">Licence No.</dt>
                    <dd className="font-mono font-bold">{inst.licence_number}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Experience</dt>
                    <dd className="font-bold">{inst.experience_years} years</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Vehicles</dt>
                    <dd className="font-bold capitalize">{(inst.vehicle_types || []).join(', ')}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase text-ink/60">Preferred Shift</dt>
                    <dd className="font-bold capitalize">{inst.shift}</dd>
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
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setRejectTarget(inst)}
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {activeTab === 'payroll' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Input
              label="Payroll Month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              wrapperClass="max-w-[200px]"
            />
          </div>
          {payrollRes.loading ? (
            <Skeleton rows={5} />
          ) : (
            <Table
              data={payrollRes.data?.items || []}
              columns={[
                ...(!isInstructor
                  ? [{ key: 'instructor_name', label: 'Instructor', sortable: true }]
                  : []),
                { key: 'month', label: 'Month', render: (r) => <span className="font-mono font-bold">{r.month}</span> },
                { key: 'lessons_count', label: 'Lessons', sortable: true },
                { key: 'hours_taught', label: 'Hours', sortable: true, render: (r) => <span className="font-mono">{r.hours_taught} hrs</span> },
                { key: 'rate', label: 'Hourly Rate', render: (r) => <span className="font-mono">{formatINR(r.rate)}</span> },
                { key: 'amount', label: 'Total Pay', sortable: true, render: (r) => <span className="font-mono font-extrabold">{formatINR(r.amount)}</span> },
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

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Instructor">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createInstMut.mutate(newInst);
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" required value={newInst.name} onChange={(e) => setNewInst((p) => ({ ...p, name: e.target.value }))} />
            <Input label="Phone" required value={newInst.phone} onChange={(e) => setNewInst((p) => ({ ...p, phone: e.target.value }))} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select
              label="Gender"
              value={newInst.gender}
              onChange={(e) => setNewInst((p) => ({ ...p, gender: e.target.value }))}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
            />
            <Select
              label="Shift"
              value={newInst.shift}
              onChange={(e) => setNewInst((p) => ({ ...p, shift: e.target.value }))}
              options={[
                { value: 'morning', label: 'Morning' },
                { value: 'evening', label: 'Evening' },
              ]}
            />
            <Input
              label="Hourly Rate (₹)"
              type="number"
              value={newInst.hourly_rate_rupees}
              onChange={(e) => setNewInst((p) => ({ ...p, hourly_rate_rupees: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={createInstMut.loading}>Save Instructor</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirm={() => rejectMut.mutate({ instId: rejectTarget.id, reason: rejectReason })}
        loading={rejectMut.loading}
        title={`Reject ${rejectTarget?.name}?`}
        message="Provide a clear reason so the instructor knows why their application was rejected."
        confirmLabel="Reject Application"
      >
        <Textarea
          label="Rejection Reason"
          required
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Driving licence number could not be verified"
        />
      </ConfirmDialog>
    </div>
  );
}
