import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { reportsApi } from '../../services/api';
import { formatINR } from '../../services/format';
import { exportToCsv } from '../../services/csv';
import useFetch from '../../hooks/useFetch';
import spotRupee from '../../assets/spot-rupee.svg';
import spotLicence from '../../assets/spot-licence.svg';
import spotCar from '../../assets/spot-car.svg';
import spotEnquiry from '../../assets/spot-enquiry.svg';
import Card from '../common/Card';
import Button from '../common/Button';
import DateRangePicker from '../common/DateRangePicker';
import StatCard from './StatCard';
import Table from '../common/Table';
import Skeleton from '../common/Skeleton';

export default function ReportsPanel() {
  const [period, setPeriod] = useState('month');
  const [range, setRange] = useState({ from: '', to: '' });

  const summaryRes = useFetch(
    () =>
      reportsApi.summary({
        period,
        from: period === 'custom' ? range.from : undefined,
        to: period === 'custom' ? range.to : undefined,
      }),
    [period, range.from, range.to]
  );
  const byCourseRes = useFetch(() => reportsApi.incomeByCourse(), []);
  const vehCostRes = useFetch(() => reportsApi.vehicleCosts(), []);
  const passRes = useFetch(() => reportsApi.passRate(), []);
  const convRes = useFetch(() => reportsApi.enquiryConversion(), []);
  const bdRes = useFetch(() => reportsApi.breakdowns(), []);

  if (summaryRes.loading) return <Skeleton variant="cards" rows={4} />;

  const summary = summaryRes.data;
  const vehicleCosts = vehCostRes.data?.items || [];
  const pass = passRes.data;

  const handleExportVehicleCosts = () => {
    exportToCsv('firstgear-vehicle-costs.csv', vehicleCosts, [
      { key: 'vehicle_number', label: 'Vehicle' },
      { key: 'vehicle_type', label: 'Type' },
      { key: 'lessons_completed', label: 'Lessons' },
      { key: 'fuel_cost', label: 'Fuel (INR)', accessor: (r) => (r.fuel_cost / 100).toFixed(2) },
      { key: 'service_cost', label: 'Service (INR)', accessor: (r) => (r.service_cost / 100).toFixed(2) },
      { key: 'repair_cost', label: 'Repairs (INR)', accessor: (r) => (r.repair_cost / 100).toFixed(2) },
      { key: 'total_cost', label: 'Total Cost (INR)', accessor: (r) => (r.total_cost / 100).toFixed(2) },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-2">
          {['today', 'week', 'month', 'custom'].map((p) => (
            <Button
              key={p}
              size="sm"
              variant={period === p ? 'primary' : 'secondary'}
              onClick={() => setPeriod(p)}
            >
              {p === 'today' ? 'Today' : p === 'week' ? 'Last 7 Days' : p === 'month' ? 'This Month' : 'Custom'}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="accent" onClick={handleExportVehicleCosts}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
          <Button size="sm" variant="secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print Report
          </Button>
        </div>
      </div>

      {period === 'custom' && (
        <DateRangePicker from={range.from} to={range.to} onChange={setRange} />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Period Income" value={formatINR(summary?.total_income || 0)} art={spotRupee} tone="auburn" />
        <StatCard label="Dues Outstanding" value={formatINR(summary?.dues_total || 0)} art={spotEnquiry} tone="blush" />
        <StatCard
          label="First-Attempt Pass Rate"
          value={`${pass?.first_attempt_rate ?? 0}%`}
          hint={`${pass?.first_attempt_passed ?? 0}/${pass?.first_attempt_total ?? 0} first attempts`}
          art={spotLicence}
        />
        <StatCard
          label="Overall RTO Pass Rate"
          value={`${pass?.overall_rate ?? 0}%`}
          hint={`${pass?.total_passed ?? 0}/${pass?.total_completed ?? 0} tests`}
          art={spotCar}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Income by Source & Method" accent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase text-ink/55">By Source</p>
              {(summary?.by_source || []).map((s) => (
                <div key={s.source} className="flex justify-between rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                  <span className="font-bold capitalize">{s.source.replace('_', ' ')}</span>
                  <span className="font-mono font-extrabold">{formatINR(s.amount)}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase text-ink/55">By Method</p>
              {(summary?.by_method || []).map((m) => (
                <div key={m.method} className="flex justify-between rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5">
                  <span className="font-bold uppercase">{m.method}</span>
                  <span className="font-mono font-extrabold">{formatINR(m.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Income by Course" accent>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(byCourseRes.data?.items || []).map((c) => ({
                  name: c.course,
                  income: Math.round(c.amount / 100),
                }))}
              >
                <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600, fill: '#1C1917' }} />
                <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                <Bar dataKey="income" fill="#A52A2A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Enquiry → Learner Conversion by Source" accent>
          <div className="space-y-2.5">
            {(convRes.data?.items || []).map((c) => (
              <div key={c.source} className="flex items-center justify-between rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5 text-sm">
                <span className="font-bold uppercase">{c.source.replace('_', ' ')}</span>
                <span className="font-mono font-extrabold">
                  {c.converted} / {c.total} ({c.rate}%)
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Breakdowns per Vehicle" accent>
          {(bdRes.data?.items || []).length === 0 ? (
            <p className="text-sm text-ink/60">No breakdowns logged.</p>
          ) : (
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bdRes.data?.items || []}>
                  <XAxis dataKey="vehicle_number" tick={{ fontSize: 11, fontWeight: 600, fill: '#1C1917' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#57534E' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#A52A2A" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <Card title="Fleet Running Cost & Lessons per Vehicle" accent>
        <Table
          data={vehicleCosts}
          keyField="vehicle_id"
          columns={[
            { key: 'vehicle_number', label: 'Vehicle', sortable: true },
            { key: 'vehicle_type', label: 'Type', sortable: true },
            { key: 'lessons_completed', label: 'Lessons', sortable: true },
            { key: 'fuel_cost', label: 'Fuel', sortable: true, render: (r) => <span className="font-mono">{formatINR(r.fuel_cost)}</span> },
            { key: 'service_cost', label: 'Services', sortable: true, render: (r) => <span className="font-mono">{formatINR(r.service_cost)}</span> },
            { key: 'repair_cost', label: 'Repairs', sortable: true, render: (r) => <span className="font-mono">{formatINR(r.repair_cost)}</span> },
            { key: 'total_cost', label: 'Total Cost', sortable: true, render: (r) => <span className="font-mono font-extrabold">{formatINR(r.total_cost)}</span> },
          ]}
        />
      </Card>
    </div>
  );
}
