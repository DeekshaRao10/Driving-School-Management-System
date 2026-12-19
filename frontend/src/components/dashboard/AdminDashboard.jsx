import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CalendarClock, IndianRupee, AlertCircle, PhoneCall, Car } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { reportsApi, lessonsApi, vehiclesApi, licencesApi, enquiriesApi } from '../../services/api';
import { formatINR, formatTime, todayISO } from '../../services/format';
import { getLlStatus, getExpiryAlertLevel } from '../../services/rules';
import useFetch from '../../hooks/useFetch';
import useLookups from '../../hooks/useLookups';
import StatCard from './StatCard';
import AlertList from './AlertList';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Skeleton from '../common/Skeleton';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const today = todayISO();
  const { instructors, vehicles, learnerById, vehicleById, instructorById } = useLookups();

  const dashRes = useFetch(() => reportsApi.dashboard(), []);
  const incomeRes = useFetch(() => reportsApi.incomeByCourse(), []);
  const funnelRes = useFetch(() => reportsApi.enquiryConversion(), []);
  const todayLessonsRes = useFetch(() => lessonsApi.list({ date: today }), [today]);
  const breakdownsRes = useFetch(() => vehiclesApi.listBreakdowns(), []);
  const finesRes = useFetch(() => vehiclesApi.listFines(), []);
  const licencesRes = useFetch(() => licencesApi.list(), []);
  const enquiriesRes = useFetch(() => enquiriesApi.list(), []);

  const kpi = dashRes.data;
  const todayLessons = (todayLessonsRes.data?.items || []).filter((l) => l.status !== 'cancelled');

  const alerts = useMemo(() => {
    const list = [];
    if (kpi?.pending_approvals > 0) {
      list.push({
        id: 'pending-inst',
        title: `${kpi.pending_approvals} instructor(s) awaiting approval`,
        message: 'Review submitted profile and driving licence to make them bookable.',
        tag: 'Approval',
        severity: 'warn',
        actionLabel: 'Review',
        to: '/instructors?tab=approvals',
      });
    }

    (breakdownsRes.data?.items || [])
      .filter((b) => b.status === 'open')
      .forEach((b) => {
        list.push({
          id: `bd-${b.id}`,
          title: `Vehicle breakdown: ${b.vehicle_number}`,
          message: `${b.description} (${b.affected_lesson_ids?.length || 0} lessons affected)`,
          tag: 'Breakdown',
          severity: 'danger',
          actionLabel: 'Reassign',
          to: '/vehicles?tab=breakdowns',
        });
      });

    instructors
      .filter((i) => i.on_leave_today)
      .forEach((inst) => {
        const affectedCount = todayLessons.filter(
          (l) => Number(l.instructor_id) === Number(inst.id) && l.status === 'scheduled'
        ).length;
        list.push({
          id: `leave-${inst.id}`,
          title: `${inst.name} is on leave today`,
          message: `${affectedCount} scheduled lesson(s) need reassignment.`,
          tag: 'Instructor Leave',
          severity: affectedCount > 0 ? 'danger' : 'warn',
          actionLabel: 'Reassign',
          to: `/instructors/${inst.id}`,
        });
      });

    (licencesRes.data?.items || []).forEach((lic) => {
      const st = getLlStatus(lic, today);
      if (['expired', 'critical', 'warn', 'due_soon'].includes(st.alertLevel)) {
        list.push({
          id: `ll-${lic.learner_id}`,
          title: st.alertLevel === 'expired' ? `LL EXPIRED: ${lic.learner_name}` : `LL expiring in ${st.daysToExpiry}d: ${lic.learner_name}`,
          message: `LL ${lic.ll_number} expiry ${st.llExpiryDate}`,
          tag: 'LL Expiry',
          severity: st.alertLevel === 'expired' || st.alertLevel === 'critical' ? 'danger' : 'warn',
          actionLabel: 'Open',
          to: `/learners/${lic.learner_id}?tab=licence`,
        });
      }
    });

    vehicles.forEach((v) => {
      (v.papers || []).forEach((p) => {
        const exp = getExpiryAlertLevel(p.expiry_date, today);
        if (['expired', 'critical', 'warn', 'due_soon'].includes(exp.level)) {
          list.push({
            id: `paper-${v.id}-${p.doc_type}`,
            title: `${p.doc_type.toUpperCase()} expiring: ${v.vehicle_number}`,
            message: exp.daysLeft < 0 ? 'Expired' : `${exp.daysLeft} days left (${p.expiry_date})`,
            tag: 'Vehicle Paper',
            severity: exp.daysLeft <= 7 ? 'danger' : 'warn',
            actionLabel: 'View',
            to: `/vehicles/${v.id}`,
          });
        }
      });
    });

    (finesRes.data?.items || [])
      .filter((f) => f.status === 'unpaid')
      .forEach((f) => {
        list.push({
          id: `fine-${f.id}`,
          title: `Unpaid challan: ${f.vehicle_number}`,
          message: `${f.offence} (${formatINR(f.amount)})`,
          tag: 'Fine',
          severity: 'warn',
          actionLabel: 'Fines',
          to: '/vehicles?tab=fines',
        });
      });

    const followUpsDue = (enquiriesRes.data?.items || []).filter(
      (e) => !['converted', 'lost'].includes(e.status) && e.follow_up_date && e.follow_up_date <= today
    ).length;
    if (followUpsDue > 0) {
      list.push({
        id: 'enq-followup',
        title: `${followUpsDue} enquiry follow-up(s) due`,
        message: 'Call back prospective Pune learners to book trials.',
        tag: 'Enquiries',
        severity: 'info',
        actionLabel: 'Enquiries',
        to: '/learners?tab=enquiries',
      });
    }

    return list;
  }, [kpi, breakdownsRes.data, instructors, todayLessons, licencesRes.data, vehicles, finesRes.data, enquiriesRes.data, today]);

  if (dashRes.loading) return <Skeleton variant="cards" rows={6} />;

  const courseChartData = (incomeRes.data?.items || []).map((c) => ({
    name: c.course,
    income: Math.round((c.amount || 0) / 100),
  }));

  return (
    <div className="space-y-6">
      {/* Yellow Hero */}
      <div className="rounded-md border-[3px] border-ink bg-primary p-5 sm:p-6 shadow-[6px_6px_0_0_#000] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider">FirstGear Control Tower</p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
            Pune Operations Today
          </h1>
          <p className="text-sm font-semibold text-ink/80 mt-1">
            12 dual-control cars · 6 scooters · 10 active instructors
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/learners?tab=enquiries')}
            className="nb-btn bg-white text-ink text-xs"
          >
            + Quick Enquiry
          </button>
          <button
            type="button"
            onClick={() => navigate('/lessons?tab=book')}
            className="nb-btn bg-accent text-ink text-xs"
          >
            + Book Lesson
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Active Learners"
          value={kpi?.active_learners ?? 0}
          icon={Users}
          color="bg-accent"
          onClick={() => navigate('/learners')}
        />
        <StatCard
          label="Lessons Today"
          value={kpi?.lessons_today ?? 0}
          icon={CalendarClock}
          color="bg-info text-white"
          onClick={() => navigate('/lessons')}
        />
        <StatCard
          label="Income Today"
          value={formatINR(kpi?.income_today ?? 0)}
          hint={`Month: ${formatINR(kpi?.income_month ?? 0)}`}
          icon={IndianRupee}
          color="bg-primary"
          onClick={() => navigate('/payments')}
        />
        <StatCard
          label="Dues Outstanding"
          value={formatINR(kpi?.dues_outstanding ?? 0)}
          icon={AlertCircle}
          color="bg-warn"
          onClick={() => navigate('/payments?tab=dues')}
        />
        <StatCard
          label="Open Enquiries"
          value={kpi?.open_enquiries ?? 0}
          icon={PhoneCall}
          color="bg-lilac"
          onClick={() => navigate('/learners?tab=enquiries')}
        />
        <StatCard
          label="Vehicles Off-Road"
          value={kpi?.vehicles_off_road ?? 0}
          icon={Car}
          color="bg-danger text-white"
          onClick={() => navigate('/vehicles')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <AlertList alerts={alerts.slice(0, 8)} />

        <Card title="Today's Mini Timetable" subtitle={`${todayLessons.length} active slots`} accent>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {todayLessons.slice(0, 8).map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between gap-3 rounded border-2 border-ink bg-paper px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-bold truncate">
                    {learnerById[Number(l.learner_id)]?.name || `Learner #${l.learner_id}`}
                  </p>
                  <p className="text-xs text-ink/70 truncate">
                    {instructorById[Number(l.instructor_id)]?.name} · {vehicleById[Number(l.vehicle_id)]?.vehicle_number}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-extrabold">{formatTime(l.start_time)}</p>
                  <Badge status={l.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title="Income by Course (₹)" accent>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 700, fill: '#000' }} />
                <YAxis tick={{ fontSize: 11, fill: '#000' }} />
                <Tooltip
                  formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                  contentStyle={{ border: '3px solid #000', boxShadow: '4px 4px 0 0 #000' }}
                />
                <Bar dataKey="income" fill="#3BCEAC" stroke="#000" strokeWidth={2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Enquiry Conversion Funnel" accent>
          <div className="space-y-3">
            {(funnelRes.data?.items || []).map((row) => (
              <div key={row.source} className="rounded border-2 border-ink bg-paper p-3">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="uppercase">{row.source.replace('_', ' ')}</span>
                  <span className="font-mono">
                    {row.converted} / {row.total} ({row.rate}%)
                  </span>
                </div>
                <div className="mt-2 h-3 w-full rounded-sm border-2 border-ink bg-muted overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${row.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
