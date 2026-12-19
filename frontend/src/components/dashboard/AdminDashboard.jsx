import { useNavigate } from 'react-router-dom';
import { Users, CalendarClock, IndianRupee, Car, ArrowUpRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { adminApi } from '../../services/adminApi';
import { formatRupees, formatTime, todayISO } from '../../services/format';
import { getLlStatus } from '../../services/rules';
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

  const dashRes = useFetch(() => adminApi.getDashboard(), []);
  const reportRes = useFetch(() => adminApi.getReportOverview(), []);
  const incomeRes = useFetch(() => adminApi.getRevenueByCourse(), []);
  const funnelRes = useFetch(() => adminApi.getEnquiryConversion(), []);
  const todayLessonsRes = useFetch(() => adminApi.listLessons(), []);
  const breakdownsRes = useFetch(() => adminApi.listBreakdowns(), []);
  const licencesRes = useFetch(() => adminApi.listLicences(), []);
  const enquiriesRes = useFetch(() => adminApi.listEnquiries(), []);
  const paymentsRes = useFetch(() => adminApi.listPayments(), []);
  const paymentSummariesRes = useFetch(() => adminApi.listPaymentSummaries(), []);
  const pendingInstructorsRes = useFetch(() => adminApi.listPendingInstructors(), []);

  const kpi = dashRes.data;
  const lessons = todayLessonsRes.data?.items || [];
  const todayLessons = lessons.filter(
    (lesson) => lesson.lesson_date === today && lesson.status === 'scheduled'
  );
  const enquiries = enquiriesRes.data?.items || [];
  const openEnquiries = enquiries.filter(
    (enquiry) => !['converted', 'closed'].includes(enquiry.status)
  ).length;
  const pendingInstructors = pendingInstructorsRes.data?.items || [];
  const offRoadVehicles = vehicles.filter((vehicle) => vehicle.status !== 'available').length;
  const payments = paymentsRes.data?.items || [];
  const paymentsThisMonth = payments
    .filter((payment) => payment.status === 'paid' && String(payment.payment_date).startsWith(today.slice(0, 7)))
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const paymentsToday = payments
    .filter((payment) => payment.status === 'paid' && String(payment.payment_date).startsWith(today))
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);
  const outstandingBalance = (paymentSummariesRes.data || []).reduce(
    (total, summary) => total + Number(summary.outstanding_balance || 0),
    0
  );

  const alerts = [];
  if (pendingInstructors.length > 0) {
    alerts.push({
      id: 'pending-inst',
      title: `${pendingInstructors.length} instructor(s) awaiting approval`,
      message: 'Review submitted instructor profiles and approve eligible accounts.',
      tag: 'Approval',
      severity: 'warn',
      actionLabel: 'Review',
      to: '/instructors?tab=approvals',
    });
  }

  (breakdownsRes.data?.items || [])
    .filter((breakdown) => breakdown.status === 'reported')
    .forEach((b) => {
      alerts.push({
        id: `bd-${b.id}`,
        title: `Vehicle breakdown: ${vehicleById[Number(b.vehicle_id)]?.vehicle_number || `#${b.vehicle_id}`}`,
        message: b.description,
        tag: 'Breakdown',
        severity: 'danger',
        actionLabel: 'Review',
        to: '/vehicles?tab=breakdowns',
      });
    });

  (licencesRes.data?.items || []).forEach((lic) => {
    const st = getLlStatus(lic, today);
    if (['expired', 'critical', 'warn', 'due_soon'].includes(st.alertLevel)) {
      alerts.push({
        id: `ll-${lic.learner_id}`,
        title: st.alertLevel === 'expired'
          ? `LL EXPIRED: ${learnerById[Number(lic.learner_id)]?.name || `Learner #${lic.learner_id}`}`
          : `LL expiring in ${st.daysToExpiry}d: ${learnerById[Number(lic.learner_id)]?.name || `Learner #${lic.learner_id}`}`,
        message: `LL ${lic.ll_number} expiry ${st.llExpiryDate}`,
        tag: 'LL Expiry',
        severity: st.alertLevel === 'expired' || st.alertLevel === 'critical' ? 'danger' : 'warn',
        actionLabel: 'Open',
        to: `/learners/${lic.learner_id}?tab=licence`,
      });
    }
  });

  if (reportRes.data?.pending_documents > 0) {
    alerts.push({
      id: 'pending-documents',
      title: `${reportRes.data.pending_documents} document(s) awaiting review`,
      message: 'Verify or reject learner documents from the Documents workspace.',
      tag: 'Documents',
      severity: 'warn',
      actionLabel: 'Review',
      to: '/learners?tab=documents',
    });
  }

  if (dashRes.loading) return <Skeleton variant="cards" rows={4} />;
  if (dashRes.error) {
    return (
      <Card>
        <h1 className="font-display text-xl font-extrabold">Dashboard data unavailable</h1>
        <p className="mt-2 text-sm text-danger">{dashRes.error}</p>
        <p className="mt-2 text-sm text-ink/60">
          Check that the backend is running and the signed-in account has admin access.
        </p>
      </Card>
    );
  }

  const courseChartData = (incomeRes.data?.items || []).map((c) => ({
    name: c.course,
    income: Math.round(Number(c.amount || 0)),
  }));

  const firstName = (user?.full_name || user?.name)?.split(' ')[0] || 'Admin';
  const availableVehicles = vehicles.filter((vehicle) => vehicle.status === 'available').length;
  const carCount = vehicles.filter((vehicle) => vehicle.vehicle_type === 'car').length;
  const scooterCount = vehicles.filter((vehicle) => vehicle.vehicle_type === 'scooter').length;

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
      sub: `${openEnquiries} open`,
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
      sub: `${vehicles.length} vehicles`,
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
            {carCount} cars · {scooterCount} scooters · {instructors.length} instructors on roster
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
              What are you managing today? {todayLessons.length} scheduled lessons · {openEnquiries} open enquiries ·{' '}
              {offRoadVehicles} vehicle(s) off-road.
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
          hint={`${openEnquiries} open enquiries`}
          icon={Users}
          art={spotEnquiry}
          onClick={() => navigate('/learners')}
        />
        <StatCard
          label="Lessons Today"
          value={todayLessons.length}
          hint="06:00 AM – 08:00 PM IST"
          icon={CalendarClock}
          art={spotCalendar}
          onClick={() => navigate('/lessons')}
        />
        <StatCard
          label="Total Revenue"
          value={formatRupees(kpi?.total_revenue ?? 0)}
          hint={`This month: ${formatRupees(paymentsThisMonth)} · Today: ${formatRupees(paymentsToday)} · Dues: ${formatRupees(outstandingBalance)}`}
          icon={IndianRupee}
          art={spotRupee}
          tone="auburn"
          onClick={() => navigate('/payments')}
        />
        <StatCard
          label="Fleet Status"
          value={`${availableVehicles} / ${vehicles.length}`}
          hint={offRoadVehicles ? `${offRoadVehicles} off-road (tap to inspect)` : 'All vehicles available'}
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
                  <span className="uppercase">{row.source.replaceAll('_', ' ')}</span>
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
