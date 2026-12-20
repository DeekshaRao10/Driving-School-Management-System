import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, CalendarClock, IndianRupee, Car, ArrowUpRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { reportsApi, lessonsApi, vehiclesApi, licencesApi, enquiriesApi } from '../../services/api';
import { formatINR, formatTime, todayISO } from '../../services/format';
import { getLlStatus, getExpiryAlertLevel } from '../../services/rules';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useLookups from '../../hooks/useLookups';
import heroAdmin from '../../assets/hero-admin.svg';
import spotEnquiry from '../../assets/spot-enquiry.svg';
import spotCalendar from '../../assets/spot-calendar.svg';
import spotRupee from '../../assets/spot-rupee.svg';
import spotCar from '../../assets/spot-car.svg';
import spotLicence from '../../assets/spot-licence.svg';
import StatCard from './StatCard';
import AlertList from './AlertList';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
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

  if (dashRes.loading) return <Skeleton variant="cards" rows={4} />;

  const courseChartData = (incomeRes.data?.items || []).map((c) => ({
    name: c.course,
    income: Math.round((c.amount || 0) / 100),
  }));

  const firstName = user?.full_name?.split(' ')[0] || 'Admin';

  const quickTiles = [
    {
      label: 'Book Lesson',
      sub: 'Timetable',
      art: spotCalendar,
      to: '/lessons?tab=book',
      featured: true,
    },
    {
      label: 'Enquiries',
      sub: `${kpi?.open_enquiries ?? 0} open`,
      art: spotEnquiry,
      to: '/learners?tab=enquiries',
    },
    {
      label: 'Licences',
      sub: 'RTO pipeline',
      art: spotLicence,
      to: '/learners?tab=licences',
    },
    {
      label: 'Fleet',
      sub: '18 vehicles',
      art: spotCar,
      to: '/vehicles',
    },
    {
      label: 'Billing',
      sub: 'GST & dues',
      art: spotRupee,
      to: '/payments',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Split Editorial Showcase & Illustrated Category Strip */}
      <div className="rounded-3xl border border-ink/15 bg-card overflow-hidden shadow-[0_14px_40px_-14px_rgba(28,25,23,0.1)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left Framed Editorial Story Panel (matches SignIn/SignUp aesthetic) */}
        <div className="lg:col-span-5 bg-blush/45 border-b lg:border-b-0 lg:border-r border-ink/12 p-6 sm:p-8 flex flex-col items-center justify-center text-center">
          <img
            src={heroAdmin}
            alt="FirstGear operations editorial illustration"
            className="w-full max-w-[270px] h-auto object-contain fg-float"
          />
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-primary">
            FirstGear Pune · Control Tower
          </p>
          <p className="text-xs font-medium text-ink/60 mt-1 max-w-xs">
            12 dual-control cars · 6 scooters · 10 instructors on roster
          </p>
        </div>

        {/* Right Editorial Greeting & Illustrated Category Tiles */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-blush/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              Today&apos;s Brief
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-ink leading-tight mt-3">
              Hello, {firstName}.
            </h1>
            <p className="text-sm sm:text-base font-medium text-ink/65 mt-1.5">
              What are you managing today? {todayLessons.length} scheduled lessons · {kpi?.open_enquiries ?? 0} open enquiries ·{' '}
              {kpi?.vehicles_off_road ?? 0} vehicle(s) off-road.
            </p>
          </div>

          {/* Square Illustrated Action Tiles (inspired by reference card strip) */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-ink/45 mb-3">
              Quick Workspace Jump
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {quickTiles.map((tile) => (
                <button
                  key={tile.label}
                  type="button"
                  onClick={() => navigate(tile.to)}
                  className={`group flex flex-col items-center justify-between rounded-2xl border p-3 text-center transition-all duration-200 cursor-pointer hover:-translate-y-1 ${
                    tile.featured
                      ? 'bg-primary border-primary text-white shadow-[0_10px_24px_-8px_rgba(165,42,42,0.45)]'
                      : 'bg-paper/75 border-ink/12 text-ink hover:bg-card hover:border-primary/40 hover:shadow-sm'
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border p-1.5 transition-transform duration-200 group-hover:scale-105 ${
                      tile.featured ? 'bg-card border-white/40' : 'bg-card border-ink/10'
                    }`}
                  >
                    <img src={tile.art} alt="" className="h-full w-full object-contain" />
                  </div>
                  <div className="mt-2.5">
                    <p className="text-xs font-extrabold leading-tight flex items-center justify-center gap-0.5">
                      {tile.label}
                      <ArrowUpRight className="h-3 w-3 opacity-70" />
                    </p>
                    <p
                      className={`text-[10px] font-medium mt-0.5 ${
                        tile.featured ? 'text-white/80' : 'text-ink/55'
                      }`}
                    >
                      {tile.sub}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Balanced 4-Column Executive KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Active Learners"
          value={kpi?.active_learners ?? 0}
          hint={`${kpi?.open_enquiries ?? 0} open enquiries`}
          icon={Users}
          art={spotEnquiry}
          onClick={() => navigate('/learners')}
        />
        <StatCard
          label="Lessons Today"
          value={kpi?.lessons_today ?? 0}
          hint="06:00 AM – 08:00 PM IST"
          icon={CalendarClock}
          art={spotCalendar}
          onClick={() => navigate('/lessons')}
        />
        <StatCard
          label="Month Revenue"
          value={formatINR(kpi?.income_month ?? 0)}
          hint={`Today: ${formatINR(kpi?.income_today ?? 0)} · Dues: ${formatINR(kpi?.dues_outstanding ?? 0)}`}
          icon={IndianRupee}
          art={spotRupee}
          tone="auburn"
          onClick={() => navigate('/payments')}
        />
        <StatCard
          label="Fleet Status"
          value={`${Math.max(0, 18 - (kpi?.vehicles_off_road ?? 0))} / 18`}
          hint={kpi?.vehicles_off_road ? `${kpi.vehicles_off_road} off-road (tap to inspect)` : 'All vehicles available'}
          icon={Car}
          art={spotCar}
          tone={kpi?.vehicles_off_road > 0 ? 'blush' : 'paper'}
          onClick={() => navigate('/vehicles')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <AlertList alerts={alerts.slice(0, 7)} />

        <Card
          title="Today's Schedule"
          subtitle={`${todayLessons.length} active slots`}
          accent
          action={
            <Button size="sm" variant="secondary" onClick={() => navigate('/lessons')}>
              Full Timetable
            </Button>
          }
        >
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
                <div className="text-right shrink-0 flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold">{formatTime(l.start_time)}</span>
                  <Badge status={l.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title="Revenue by Course (₹)" accent>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600, fill: '#1C1917' }} />
                <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                <Tooltip
                  formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`}
                  contentStyle={{ border: '1px solid #e7e5e4', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="income" fill="#A52A2A" radius={[8, 8, 0, 0]} />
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
