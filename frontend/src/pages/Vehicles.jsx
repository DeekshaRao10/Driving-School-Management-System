import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Car, Wrench, FileWarning, Plus, ArrowLeft, Fuel } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import useAuth from '../hooks/useAuth';
import useFetch from '../hooks/useFetch';
import useLookups from '../hooks/useLookups';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { vehiclesApi, lessonsApi, reportsApi } from '../services/api';
import { can } from '../services/roles';
import { VEHICLE_DOC_TYPES } from '../services/constants';
import { formatDate, formatINR, toPaise, todayISO } from '../services/format';
import { getExpiryAlertLevel } from '../services/rules';
import heroVehicles from '../assets/hero-vehicles.svg';
import spotCar from '../assets/spot-car.svg';
import spotScooter from '../assets/spot-scooter.svg';
import PageHeader from '../components/common/PageHeader';
import Tabs from '../components/common/Tabs';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import NumberPlate from '../components/common/NumberPlate';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import Select from '../components/common/Select';
import VehicleForm from '../components/common/VehicleForm';
import BreakdownForm from '../components/common/BreakdownForm';
import ReassignLessons from '../components/common/ReassignLessons';
import FineForm from '../components/common/FineForm';
import Skeleton from '../components/common/Skeleton';
import AdminVehicles from './AdminVehicles';

export default function Vehicles() {
  const { user } = useAuth();
  return can(user?.role, 'manage_vehicles') ? <AdminVehicles /> : <LegacyVehicles />;
}

function LegacyVehicles() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = can(user?.role, 'manage_vehicles');

  const [activeTab, setActiveTab] = useTabParam('fleet');
  const [detailTab, setDetailTab] = useState('papers');
  const [typeFilter, setTypeFilter] = useState('all');

  const [addVehOpen, setAddVehOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [reassignTarget, setReassignTarget] = useState(null);
  const [fineOpen, setFineOpen] = useState(false);
  const [docModal, setDocModal] = useState(false);
  const [svcModal, setSvcModal] = useState(false);
  const [fuelModal, setFuelModal] = useState(false);

  const [docForm, setDocForm] = useState({ doc_type: 'insurance', number: '', expiry_date: todayISO() });
  const [svcForm, setSvcForm] = useState({ service_date: todayISO(), description: '', cost_rupees: '', next_due_date: '', next_due_km: '' });
  const [fuelForm, setFuelForm] = useState({ date: todayISO(), litres: '', cost_rupees: '', odometer_km: '' });

  const { instructorById, learnerById } = useLookups({ includeLearners: isAdmin });

  const listRes = useFetch(() => vehiclesApi.list(), []);
  const detailRes = useFetch(() => vehiclesApi.get(id), [id], { enabled: Boolean(id) && !isAdmin });
  const bdRes = useFetch(() => vehiclesApi.listBreakdowns(), [], { enabled: !isAdmin });
  const bdChartRes = useFetch(() => reportsApi.breakdowns(), [], { enabled: !isAdmin });
  const finesRes = useFetch(() => vehiclesApi.listFines(), [], { enabled: !isAdmin });
  const lessonsRes = useFetch(() => lessonsApi.list(), []);

  const createVehMut = useMutation((vals) => vehiclesApi.create(vals), {
    successMessage: 'Vehicle added to fleet',
    onSuccess: () => {
      setAddVehOpen(false);
      listRes.refetch();
    },
  });

  const reportBdMut = useMutation(
    (vals) => vehiclesApi.reportBreakdown({ ...vals, vehicle_id: Number(vals.vehicle_id), reported_by: user?.full_name }),
    {
      successMessage: 'Breakdown logged & admin notified!',
      onSuccess: () => {
        setBreakdownOpen(false);
        listRes.refetch();
        bdRes.refetch();
      },
    }
  );

  const resolveBdMut = useMutation(
    (bdId) => vehiclesApi.updateBreakdown(bdId, { status: 'resolved' }),
    {
      successMessage: 'Vehicle marked back in service',
      onSuccess: () => {
        listRes.refetch();
        bdRes.refetch();
      },
    }
  );

  const reassignMut = useMutation(
    ({ bdId, assignments }) => vehiclesApi.reassignBreakdown(bdId, assignments),
    {
      successMessage: 'Lessons reassigned & learners notified!',
      onSuccess: () => {
        setReassignTarget(null);
        bdRes.refetch();
        lessonsRes.refetch();
      },
    }
  );

  const createFineMut = useMutation((vals) => vehiclesApi.createFine(vals), {
    successMessage: 'Traffic fine recorded',
    onSuccess: () => {
      setFineOpen(false);
      finesRes.refetch();
    },
  });

  const payFineMut = useMutation((fineId) => vehiclesApi.updateFine(fineId, { status: 'paid' }), {
    successMessage: 'Fine marked paid',
    onSuccess: () => finesRes.refetch(),
  });

  const addDocMut = useMutation((vals) => vehiclesApi.addDocument(id, vals), {
    successMessage: 'Paper updated',
    onSuccess: () => {
      setDocModal(false);
      detailRes.refetch();
    },
  });

  const addSvcMut = useMutation(
    (vals) => vehiclesApi.addService(id, { ...vals, cost: toPaise(vals.cost_rupees), next_due_km: Number(vals.next_due_km || 0) }),
    {
      successMessage: 'Service logged',
      onSuccess: () => {
        setSvcModal(false);
        detailRes.refetch();
      },
    }
  );

  const addFuelMut = useMutation(
    (vals) =>
      vehiclesApi.addFuelLog(id, {
        date: vals.date,
        litres: Number(vals.litres),
        cost: toPaise(vals.cost_rupees),
        odometer_km: Number(vals.odometer_km),
        logged_by: user?.full_name,
      }),
    {
      successMessage: 'Fuel log added',
      onSuccess: () => {
        setFuelModal(false);
        detailRes.refetch();
      },
    }
  );

  const allVehicles = listRes.data?.items || [];
  const allLessons = lessonsRes.data?.items || [];

  // Detail View (/vehicles/:id)
  if (id) {
    const v = detailRes.data;
    if (detailRes.loading) return <Skeleton variant="cards" rows={3} />;
    if (!v) return null;

    const totalFuel = (v.fuel_logs || []).reduce((s, f) => s + f.cost, 0);
    const totalSvc = (v.services || []).reduce((s, x) => s + x.cost, 0);
    const totalRepair = (v.breakdowns || []).reduce((s, b) => s + (b.repair_cost || 0), 0);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button size="sm" variant="secondary" onClick={() => navigate('/vehicles')}>
            <ArrowLeft className="h-4 w-4" /> Back to Fleet
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="accent" onClick={() => setFuelModal(true)}>
              <Fuel className="h-4 w-4" /> Log Fuel
            </Button>
            {isAdmin && (
              <>
                <Button size="sm" variant="primary" onClick={() => setSvcModal(true)}>+ Service</Button>
                <Button size="sm" variant="secondary" onClick={() => setDocModal(true)}>+ Paper</Button>
              </>
            )}
          </div>
        </div>

        <div className="nb-card flex flex-wrap items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-ink/12 bg-paper p-2">
              <img
                src={v.vehicle_type === 'scooter' ? spotScooter : spotCar}
                alt={v.vehicle_type}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-1">
              <NumberPlate number={v.vehicle_number} />
              <h1 className="font-display text-2xl font-extrabold mt-2">{v.model}</h1>
              <p className="text-xs font-bold uppercase text-ink/75">
                {v.vehicle_type} · {v.fuel_type} · {Number(v.odometer_km || 0).toLocaleString('en-IN')} km
              </p>
            </div>
          </div>
          <Badge status={v.status} />
        </div>

        <Tabs
          activeTab={detailTab}
          onChange={setDetailTab}
          tabs={[
            { key: 'papers', label: 'Papers' },
            { key: 'services', label: 'Services' },
            { key: 'fuel', label: 'Fuel' },
            { key: 'breakdowns', label: 'Breakdowns' },
            { key: 'fines', label: 'Fines' },
            { key: 'cost', label: 'Running Cost' },
          ]}
        />

        {detailTab === 'papers' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(v.documents || []).map((doc) => {
              const exp = getExpiryAlertLevel(doc.expiry_date);
              return (
                <Card key={doc.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-extrabold uppercase text-sm">{doc.doc_type}</span>
                    <Badge color={exp.level === 'expired' || exp.level === 'critical' ? 'danger' : exp.level === 'warn' || exp.level === 'due_soon' ? 'warn' : 'accent'}>
                      {exp.daysLeft < 0 ? 'Expired' : `${exp.daysLeft}d left`}
                    </Badge>
                  </div>
                  <p className="font-mono text-xs font-bold">{doc.number}</p>
                  <p className="text-xs text-ink/70">Expires: {formatDate(doc.expiry_date)}</p>
                </Card>
              );
            })}
          </div>
        )}

        {detailTab === 'services' && (
          <Table
            data={v.services || []}
            columns={[
              { key: 'service_date', label: 'Date', render: (r) => <span className="font-mono">{formatDate(r.service_date)}</span> },
              { key: 'description', label: 'Work Done' },
              { key: 'cost', label: 'Cost', render: (r) => <span className="font-mono font-bold">{formatINR(r.cost)}</span> },
              { key: 'next_due_date', label: 'Next Due', render: (r) => <span className="font-mono">{formatDate(r.next_due_date)}</span> },
            ]}
          />
        )}

        {detailTab === 'fuel' && (
          <Table
            data={v.fuel_logs || []}
            columns={[
              { key: 'date', label: 'Date', render: (r) => <span className="font-mono">{formatDate(r.date)}</span> },
              { key: 'litres', label: 'Litres', render: (r) => <span className="font-mono">{r.litres} L</span> },
              { key: 'cost', label: 'Cost', render: (r) => <span className="font-mono font-bold">{formatINR(r.cost)}</span> },
              { key: 'odometer_km', label: 'Odometer', render: (r) => <span className="font-mono">{r.odometer_km} km</span> },
              { key: 'logged_by', label: 'Logged By' },
            ]}
          />
        )}

        {detailTab === 'breakdowns' && (
          <Table
            data={v.breakdowns || []}
            columns={[
              { key: 'reported_at', label: 'Reported', render: (r) => <span className="font-mono text-xs">{formatDate(r.reported_at)}</span> },
              { key: 'description', label: 'Issue' },
              { key: 'reported_by', label: 'Reported By' },
              { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
            ]}
          />
        )}

        {detailTab === 'fines' && (
          <Table
            data={v.fines || []}
            columns={[
              { key: 'fine_date', label: 'Date', render: (r) => <span className="font-mono text-xs">{formatDate(r.fine_date)} {r.fine_time}</span> },
              { key: 'offence', label: 'Offence' },
              { key: 'challan_no', label: 'Challan #', render: (r) => <span className="font-mono text-xs">{r.challan_no}</span> },
              { key: 'amount', label: 'Amount', render: (r) => <span className="font-mono font-bold">{formatINR(r.amount)}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
            ]}
          />
        )}

        {detailTab === 'cost' && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card className="bg-accent/20"><p className="text-xs font-bold uppercase">Fuel</p><p className="font-mono text-2xl font-extrabold mt-1">{formatINR(totalFuel)}</p></Card>
            <Card className="bg-primary/20"><p className="text-xs font-bold uppercase">Services</p><p className="font-mono text-2xl font-extrabold mt-1">{formatINR(totalSvc)}</p></Card>
            <Card className="bg-danger/15"><p className="text-xs font-bold uppercase">Repairs</p><p className="font-mono text-2xl font-extrabold mt-1">{formatINR(totalRepair)}</p></Card>
            <Card className="bg-white"><p className="text-xs font-bold uppercase">Total Running Cost</p><p className="font-mono text-2xl font-extrabold mt-1">{formatINR(totalFuel + totalSvc + totalRepair)}</p></Card>
          </div>
        )}

        <Modal open={docModal} onClose={() => setDocModal(false)} title="Update Vehicle Paper" size="sm">
          <form onSubmit={(e) => { e.preventDefault(); addDocMut.mutate(docForm); }} className="space-y-4">
            <Select label="Document Type" value={docForm.doc_type} onChange={(e) => setDocForm((p) => ({ ...p, doc_type: e.target.value }))} options={VEHICLE_DOC_TYPES.map((d) => ({ value: d.key, label: d.label }))} />
            <Input label="Policy / Certificate Number" required value={docForm.number} onChange={(e) => setDocForm((p) => ({ ...p, number: e.target.value }))} />
            <Input label="Expiry Date" type="date" required value={docForm.expiry_date} onChange={(e) => setDocForm((p) => ({ ...p, expiry_date: e.target.value }))} />
            <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setDocModal(false)}>Cancel</Button><Button type="submit" variant="primary" loading={addDocMut.loading}>Save Paper</Button></div>
          </form>
        </Modal>

        <Modal open={svcModal} onClose={() => setSvcModal(false)} title="Log Vehicle Service" size="sm">
          <form onSubmit={(e) => { e.preventDefault(); addSvcMut.mutate(svcForm); }} className="space-y-4">
            <Input label="Service Date" type="date" required value={svcForm.service_date} onChange={(e) => setSvcForm((p) => ({ ...p, service_date: e.target.value }))} />
            <Input label="Work Description" required value={svcForm.description} onChange={(e) => setSvcForm((p) => ({ ...p, description: e.target.value }))} />
            <Input label="Cost (₹)" type="number" required value={svcForm.cost_rupees} onChange={(e) => setSvcForm((p) => ({ ...p, cost_rupees: e.target.value }))} />
            <Input label="Next Due Date" type="date" value={svcForm.next_due_date} onChange={(e) => setSvcForm((p) => ({ ...p, next_due_date: e.target.value }))} />
            <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setSvcModal(false)}>Cancel</Button><Button type="submit" variant="primary" loading={addSvcMut.loading}>Save Service</Button></div>
          </form>
        </Modal>

        <Modal open={fuelModal} onClose={() => setFuelModal(false)} title="Log Fuel Fill-up" size="sm">
          <form onSubmit={(e) => { e.preventDefault(); addFuelMut.mutate(fuelForm); }} className="space-y-4">
            <Input label="Date" type="date" required value={fuelForm.date} onChange={(e) => setFuelForm((p) => ({ ...p, date: e.target.value }))} />
            <Input label="Litres" type="number" step="0.1" required value={fuelForm.litres} onChange={(e) => setFuelForm((p) => ({ ...p, litres: e.target.value }))} />
            <Input label="Cost (₹)" type="number" required value={fuelForm.cost_rupees} onChange={(e) => setFuelForm((p) => ({ ...p, cost_rupees: e.target.value }))} />
            <Input label="Odometer (km)" type="number" required value={fuelForm.odometer_km} onChange={(e) => setFuelForm((p) => ({ ...p, odometer_km: e.target.value }))} />
            <div className="flex justify-end gap-2"><Button variant="secondary" onClick={() => setFuelModal(false)}>Cancel</Button><Button type="submit" variant="accent" loading={addFuelMut.loading}>Save Fuel Log</Button></div>
          </form>
        </Modal>
      </div>
    );
  }

  const filteredVehicles = allVehicles.filter(
    (v) => typeFilter === 'all' || v.vehicle_type === typeFilter
  );
  const breakdowns = bdRes.data?.items || [];
  const openBreakdownsCount = breakdowns.filter((b) => b.status === 'open').length;

  const tabs = [
    { key: 'fleet', label: 'Fleet', icon: Car },
    { key: 'breakdowns', label: 'Breakdowns', icon: Wrench, count: openBreakdownsCount },
    ...(isAdmin ? [{ key: 'fines', label: 'Fines', icon: FileWarning }] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicles & Fleet"
        subtitle="12 dual-control cars + 6 scooters · Papers, services, fuel, breakdowns and fines."
        illustration={heroVehicles}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={() => setBreakdownOpen(true)}>
              Report Breakdown
            </Button>
            {isAdmin && (
              <Button variant="primary" onClick={() => setAddVehOpen(true)}>
                <Plus className="h-4 w-4" /> Add Vehicle
              </Button>
            )}
          </div>
        }
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'fleet' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: `All (${allVehicles.length})` },
              { key: 'car', label: `Cars (${allVehicles.filter((v) => v.vehicle_type === 'car').length})` },
              { key: 'scooter', label: `Scooters (${allVehicles.filter((v) => v.vehicle_type === 'scooter').length})` },
            ].map((f) => (
              <Button key={f.key} size="sm" variant={typeFilter === f.key ? 'primary' : 'secondary'} onClick={() => setTypeFilter(f.key)}>
                {f.label}
              </Button>
            ))}
          </div>

          {listRes.loading ? (
            <Skeleton variant="cards" rows={6} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredVehicles.map((v) => {
                const hasExpiring = (v.papers || []).some((p) => ['expired', 'critical', 'warn', 'due_soon'].includes(p.alert?.level));
                return (
                  <div
                    key={v.id}
                    onClick={() => navigate(`/vehicles/${v.id}`)}
                    className="nb-card cursor-pointer hover:border-primary/40 hover:-translate-y-0.5 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 bg-paper p-1">
                          <img
                            src={v.vehicle_type === 'scooter' ? spotScooter : spotCar}
                            alt={v.vehicle_type}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <NumberPlate number={v.vehicle_number} />
                      </div>
                      <Badge status={v.status} />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-extrabold">{v.model}</h3>
                      <p className="text-xs font-bold uppercase text-ink/65">
                        {v.vehicle_type} · {v.fuel_type} · {Number(v.odometer_km || 0).toLocaleString('en-IN')} km
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t-2 border-ink/15 text-xs font-bold">
                      <span>Next svc: {v.next_service ? formatDate(v.next_service) : '—'}</span>
                      <Badge color={hasExpiring ? 'warn' : 'accent'}>
                        {hasExpiring ? 'Paper Alert' : 'Papers OK'}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'breakdowns' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {breakdowns.map((b) => (
                <div key={b.id} className="nb-card p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <NumberPlate number={b.vehicle_number} />
                      <Badge status={b.status} />
                    </div>
                    <p className="text-sm font-bold mt-1">{b.description}</p>
                    <p className="text-xs text-ink/65">
                      Reported by {b.reported_by} on {formatDate(b.reported_at)}
                    </p>
                  </div>
                  {isAdmin && (
                    <div className="flex flex-wrap gap-2">
                      {(b.affected_lesson_ids || []).length > 0 && (
                        <Button size="sm" variant="primary" onClick={() => setReassignTarget(b)}>
                          Reassign ({b.affected_lesson_ids.length})
                        </Button>
                      )}
                      {b.status !== 'resolved' && (
                        <Button size="sm" variant="accent" onClick={() => resolveBdMut.mutate(b.id)}>
                          Mark Resolved
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <Card title="Breakdowns per Vehicle" accent>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bdChartRes.data?.items || []}>
                    <XAxis dataKey="vehicle_number" tick={{ fontSize: 10, fontWeight: 700, fill: '#000' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#000' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#EE4266" stroke="#000" strokeWidth={2} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'fines' && isAdmin && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button size="sm" variant="primary" onClick={() => setFineOpen(true)}>
              <Plus className="h-4 w-4" /> Log Traffic Fine
            </Button>
          </div>
          <Table
            data={finesRes.data?.items || []}
            columns={[
              { key: 'fine_date', label: 'Date & Time', render: (r) => <span className="font-mono text-xs">{formatDate(r.fine_date)} {r.fine_time}</span> },
              { key: 'vehicle_number', label: 'Vehicle', render: (r) => <NumberPlate number={r.vehicle_number} /> },
              { key: 'offence', label: 'Offence' },
              { key: 'instructor_name', label: 'Matched Instructor' },
              { key: 'learner_name', label: 'Matched Learner' },
              { key: 'amount', label: 'Amount', render: (r) => <span className="font-mono font-extrabold">{formatINR(r.amount)}</span> },
              { key: 'status', label: 'Status', render: (r) => <Badge status={r.status} /> },
              {
                key: 'action',
                label: 'Action',
                render: (r) =>
                  r.status !== 'paid' ? (
                    <Button size="sm" variant="accent" onClick={() => payFineMut.mutate(r.id)}>
                      Mark Paid
                    </Button>
                  ) : (
                    <span className="text-xs text-ink/50">Paid</span>
                  ),
              },
            ]}
          />
        </div>
      )}

      <Modal open={addVehOpen} onClose={() => setAddVehOpen(false)} title="Add Fleet Vehicle">
        <VehicleForm loading={createVehMut.loading} onCancel={() => setAddVehOpen(false)} onSubmit={(vals) => createVehMut.mutate(vals)} />
      </Modal>

      <Modal open={breakdownOpen} onClose={() => setBreakdownOpen(false)} title="Report Vehicle Breakdown">
        <BreakdownForm vehicles={allVehicles} loading={reportBdMut.loading} onCancel={() => setBreakdownOpen(false)} onSubmit={(vals) => reportBdMut.mutate(vals)} />
      </Modal>

      <Modal open={Boolean(reassignTarget)} onClose={() => setReassignTarget(null)} title={`Reassign Lessons from ${reassignTarget?.vehicle_number}`}>
        {reassignTarget && (
          <ReassignLessons
            mode="vehicle"
            affectedLessons={allLessons.filter((l) => (reassignTarget.affected_lesson_ids || []).includes(l.id))}
            vehicles={allVehicles}
            learnerById={learnerById}
            loading={reassignMut.loading}
            onCancel={() => setReassignTarget(null)}
            onConfirm={(assignments) => reassignMut.mutate({ bdId: reassignTarget.id, assignments })}
          />
        )}
      </Modal>

      <Modal open={fineOpen} onClose={() => setFineOpen(false)} title="Log Traffic Fine (Auto-Matches Lesson)">
        <FineForm
          vehicles={allVehicles}
          lessons={allLessons}
          instructorById={instructorById}
          learnerById={learnerById}
          loading={createFineMut.loading}
          onCancel={() => setFineOpen(false)}
          onSubmit={(vals) => createFineMut.mutate(vals)}
        />
      </Modal>
    </div>
  );
}
