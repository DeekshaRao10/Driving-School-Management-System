import { Download, IndianRupee, Users, Car, CalendarClock } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { formatRupees } from '../../services/format';
import { exportToCsv } from '../../services/csv';
import useFetch from '../../hooks/useFetch';
import Card from '../common/Card';
import Button from '../common/Button';
import StatCard from './StatCard';
import Skeleton from '../common/Skeleton';

function percentage(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export default function ReportsPanel() {
  const reportRes = useFetch(() => adminApi.getReportOverview(), []);

  if (reportRes.loading) return <Skeleton variant="cards" rows={4} />;
  if (reportRes.error) {
    return (
      <Card>
        <h2 className="font-display text-xl font-extrabold">Reports unavailable</h2>
        <p className="mt-2 text-sm text-danger">{reportRes.error}</p>
        <p className="mt-2 text-sm text-ink/60">
          The report requires the admin reports endpoint from the configured backend.
        </p>
      </Card>
    );
  }

  const report = reportRes.data;
  const reportRows = [
    { metric: 'Total learners', value: report.total_learners },
    { metric: 'Total instructors', value: report.total_instructors },
    { metric: 'Total vehicles', value: report.total_vehicles },
    { metric: 'Total lessons', value: report.total_lessons },
    { metric: 'Completed lessons', value: report.completed_lessons },
    { metric: 'Scheduled lessons', value: report.scheduled_lessons },
    { metric: 'Total enquiries', value: report.total_enquiries },
    { metric: 'New enquiries', value: report.new_enquiries },
    { metric: 'Total revenue (INR)', value: report.total_revenue },
    { metric: 'Vehicle expenses (INR)', value: report.total_vehicle_expenses },
    { metric: 'Instructor payments (INR)', value: report.total_instructor_payments },
    { metric: 'Pending instructor payments (INR)', value: report.pending_instructor_payments },
    { metric: 'Pending documents', value: report.pending_documents },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">
            Live backend totals
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            School Reports
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/60">
            Operational and financial totals returned by the admin reports API.
          </p>
        </div>
        <Button
          size="sm"
          variant="accent"
          onClick={() => exportToCsv('firstgear-admin-report.csv', reportRows, [
            { key: 'metric', label: 'Metric' },
            { key: 'value', label: 'Value' },
          ])}
        >
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatRupees(report.total_revenue)}
          hint="Paid learner payments"
          icon={IndianRupee}
          tone="auburn"
        />
        <StatCard
          label="Vehicle Expenses"
          value={formatRupees(report.total_vehicle_expenses)}
          hint="Recorded fleet expenses"
          icon={Car}
        />
        <StatCard
          label="Instructor Payments"
          value={formatRupees(report.total_instructor_payments)}
          hint={`${formatRupees(report.pending_instructor_payments)} pending`}
          icon={IndianRupee}
        />
        <StatCard
          label="Learners"
          value={report.total_learners}
          hint={`${report.total_instructors} instructors · ${report.total_vehicles} vehicles`}
          icon={Users}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Lesson Operations" subtitle={`${report.total_lessons} lessons recorded`} accent>
          <div className="space-y-4">
            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-semibold">Completed</span>
                <span className="font-mono font-bold">
                  {report.completed_lessons} / {report.total_lessons}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${percentage(report.completed_lessons, report.total_lessons)}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-ink/10 bg-paper p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-ink/55">
                  <CalendarClock className="h-4 w-4" /> Scheduled
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold">{report.scheduled_lessons}</p>
              </div>
              <div className="rounded-xl border border-ink/10 bg-paper p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-ink/55">
                  <Users className="h-4 w-4" /> New Enquiries
                </div>
                <p className="mt-2 font-mono text-2xl font-extrabold">{report.new_enquiries}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="Items Requiring Attention" subtitle="Current pending records" accent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { label: 'New enquiries', value: report.new_enquiries },
              { label: 'Pending documents', value: report.pending_documents },
              { label: 'Pending instructor payouts', value: formatRupees(report.pending_instructor_payments) },
              { label: 'Scheduled lessons', value: report.scheduled_lessons },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-ink/10 bg-paper p-4">
                <p className="text-xs font-extrabold uppercase tracking-wide text-ink/55">{item.label}</p>
                <p className="mt-2 font-mono text-xl font-extrabold">{item.value}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
