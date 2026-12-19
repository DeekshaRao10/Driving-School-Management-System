import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CalendarClock, IndianRupee, AlertCircle, PhoneCall, Car, IdCard, BookOpen } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { reportsApi, lessonsApi, vehiclesApi, licencesApi, enquiriesApi } from '../../services/api';
import { formatINR, formatTime, todayISO } from '../../services/format';
import { getLlStatus, getExpiryAlertLevel } from '../../services/rules';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useLookups from '../../hooks/useLookups';
import heroAdmin from '../../assets/hero-admin.svg';
import StatCard from './StatCard';
import AlertList from './AlertList';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Skeleton from '../common/Skeleton';

export default function AdminDashboard() {
  const { user } = useAuth();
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

  const firstName = user?.full_name?.split(' ')[0] || 'Admin';

  const quickTiles = [
    { label: 'Enquiries', icon: PhoneCall, to: '/learners?tab=enquiries', active: true },
    { label: 'Book Lesson', icon: CalendarClock, to: '/lessons?tab=book' },
    { label: 'Licences', icon: IdCard, to: '/learners?tab=licences' },
    { label: 'Vehicles', icon: Car, to: '/vehicles' },
    { label: 'Courses', icon: BookOpen, to: '/courses' },
  ];

  return (
    <div className="space-y-6">
      {/* Editorial Greeting + Illustrated Art + Quick Tiles */}
      <div className="rounded-3xl border border-ink/10 bg-white p-6 sm:p-7 shadow-[0_12px_36px_-10px_rgba(24,24,27,0.08)] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={heroAdmin}
            alt="FirstGear operations illustration"
            className="h-28 w-36 object-contain shrink-0 fg-float"
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">FirstGear Pune · Control Tower</p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
              Hello {firstName}
            </h1>
            <p className="text-sm font-medium text-ink/60 mt-1">
              What are you managing today? 12 dual-control cars · 6 scooters · 10 instructors
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {quickTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.label}
                type="button"
                onClick={() => navigate(tile.to)}
                className={`flex flex-col items-center justify-center gap-1.5 w-20 h-20 rounded-2xl border transition-all cursor-pointer ${
                  tile.active
                    ? 'bg-primary border-primary text-white shadow-[0_8px_20px_-6px_rgba(15,118,110,0.35)]'
                    : 'bg-paper border-ink/10 text-ink hover:bg-muted/60 hover:-translate-y-0.5'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-bold">{tile.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          label="Active Learners"
          value={kpi?.active_learners ?? 0}
          icon={Users}
          color="bg-white"
          onClick={() => navigate('/learners')}
        />
        <StatCard
          label="Lessons Today"
          value={kpi?.lessons_today ?? 0}
          icon={CalendarClock}
          color="bg-white"
          onClick={() => navigate('/lessons')}
        />
        <StatCard
          label="Income Today"
          value={formatINR(kpi?.income_today ?? 0)}
          hint={`Month: ${formatINR(kpi?.income_month ?? 0)}`}
          icon={IndianRupee}
          color="bg-primary text-white"
          onClick={() => navigate('/payments')}
        />
        <StatCard
          label="Dues Outstanding"
          value={formatINR(kpi?.dues_outstanding ?? 0)}
          icon={AlertCircle}
          color="bg-peach/45"
          onClick={() => navigate('/payments?tab=dues')}
        />
        <StatCard
          label="Open Enquiries"
          value={kpi?.open_enquiries ?? 0}
          icon={PhoneCall}
          color="bg-white"
          onClick={() => navigate('/learners?tab=enquiries')}
        />
        <StatCard
          label="Vehicles Off-Road"
          value={kpi?.vehicles_off_road ?? 0}
          icon={Car}
          color={kpi?.vehicles_off_road > 0 ? 'bg-danger/10' : 'bg-white'}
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
                className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-bold truncate">
                    {learnerById[Number(l.learner_id)]?.name || `Learner #${l.learner_id}`}
                  </p>
                  <p className="text-xs text-ink/60 truncate">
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
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600, fill: '#18181B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#52525B' }} />
                <Tooltip
                  formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                  contentStyle={{ border: '1px solid #e4e4e7', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="income" fill="#0F766E" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Enquiry Conversion Funnel" accent>
          <div className="space-y-3">
            {(funnelRes.data?.items || []).map((row) => (
              <div key={row.source} className="rounded-xl border border-ink/10 bg-paper p-3.5">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="uppercase">{row.source.replace('_', ' ')}</span>
                  <span className="font-mono">
                    {row.converted} / {row.total} ({row.rate}%)
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${row.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
