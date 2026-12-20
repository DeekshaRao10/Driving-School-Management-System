import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { adminApi } from '../services/adminApi';
import useFetch from '../hooks/useFetch';
import useMutation from '../hooks/useMutation';
import useTabParam from '../hooks/useTabParam';
import { formatDate, formatRupees, todayISO } from '../services/format';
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
import Skeleton from '../components/common/Skeleton';
import heroVehicles from '../assets/hero-vehicles.svg';

export default function AdminVehicles() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useTabParam('fleet');
  const [expenseForm, setExpenseForm] = useState({
    vehicle_id: '',
    expense_type: '',
    amount: '',
    description: '',
    expense_date: todayISO(),
  });
  const [breakdownForm, setBreakdownForm] = useState({ vehicle_id: '', description: '' });
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  const vehiclesRes = useFetch(() => adminApi.listVehicles(), []);
  const breakdownsRes = useFetch(() => adminApi.listBreakdowns(), []);
  const expensesRes = useFetch(() => adminApi.listVehicleExpenses(), []);
  const lessonsRes = useFetch(() => adminApi.listLessons(), []);
  const vehicles = vehiclesRes.data?.items || [];
  const breakdowns = breakdownsRes.data?.items || [];
  const expenses = expensesRes.data?.items || [];
  const lessons = lessonsRes.data?.items || [];
  const vehicleById = Object.fromEntries(vehicles.map((vehicle) => [vehicle.id, vehicle]));

  const refreshFleetData = () => {
    vehiclesRes.refetch();
    breakdownsRes.refetch();
    expensesRes.refetch();
    lessonsRes.refetch();
  };
  const maintenanceMut = useMutation(
    ({ vehicleId, underMaintenance }) =>
      adminApi.updateVehicleMaintenance(vehicleId, underMaintenance),
    { successMessage: 'Vehicle maintenance status updated', onSuccess: refreshFleetData }
  );
  const breakdownMut = useMutation((payload) => adminApi.reportBreakdown(payload), {
    successMessage: 'Vehicle breakdown reported',
    onSuccess: () => {
      setBreakdownOpen(false);
      setBreakdownForm({ vehicle_id: '', description: '' });
      refreshFleetData();
    },
  });
  const resolveMut = useMutation((breakdownId) => adminApi.resolveBreakdown(breakdownId), {
    successMessage: 'Breakdown marked resolved',
    onSuccess: refreshFleetData,
  });
  const expenseMut = useMutation((payload) => adminApi.createVehicleExpense(payload), {
    successMessage: 'Vehicle expense recorded',
    onSuccess: () => {
      setExpenseOpen(false);
      setExpenseForm({
        vehicle_id: '',
        expense_type: '',
        amount: '',
        description: '',
        expense_date: todayISO(),
      });
      refreshFleetData();
    },
  });

  if (vehiclesRes.loading) return <Skeleton variant="cards" rows={3} />;

  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === Number(id));
  const vehicleLessons = id ? lessons.filter((lesson) => lesson.vehicle_id === Number(id)) : [];
  const vehicleExpenses = id ? expenses.filter((expense) => expense.vehicle_id === Number(id)) : expenses;
  const vehicleBreakdowns = id
    ? breakdowns.filter((breakdown) => breakdown.vehicle_id === Number(id))
    : breakdowns;
  const tabs = [
    { key: 'fleet', label: 'Fleet', count: vehicles.length },
    { key: 'breakdowns', label: 'Breakdowns', count: breakdowns.filter((item) => item.status !== 'resolved').length },
    { key: 'expenses', label: 'Expenses', count: expenses.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicle & Fleet Management"
        subtitle="Live fleet availability, maintenance, breakdowns, and recorded expenses."
        illustration={heroVehicles}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setBreakdownOpen(true)}>Report Breakdown</Button>
            <Button variant="primary" onClick={() => setExpenseOpen(true)}>Record Expense</Button>
          </div>
        }
      />
      {vehiclesRes.error && <Card><p className="text-sm text-danger">{vehiclesRes.error}</p></Card>}
      {id && !selectedVehicle && !vehiclesRes.error && (
        <Card><p className="text-sm text-ink/60">Vehicle #{id} is not present in the backend fleet response.</p></Card>
      )}
      {selectedVehicle && (
        <Card title={`${selectedVehicle.vehicle_number} · ${selectedVehicle.model || selectedVehicle.vehicle_type}`} accent>
          <div className="grid gap-3 sm:grid-cols-3">
            <p className="text-sm">Type: <strong>{selectedVehicle.vehicle_type}</strong></p>
            <p className="text-sm">Status: <Badge status={selectedVehicle.status} /></p>
            <p className="text-sm">Lessons in backend: <strong>{vehicleLessons.length}</strong></p>
          </div>
        </Card>
      )}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'fleet' && (
        <Card title="Fleet Availability" accent>
          <Table
            data={vehicles.filter((vehicle) => !id || vehicle.id === Number(id))}
            keyField="id"
            columns={[
              { key: 'vehicle_number', label: 'Registration', sortable: true, render: (vehicle) => <NumberPlate number={vehicle.vehicle_number} /> },
              { key: 'vehicle_type', label: 'Type', sortable: true },
              { key: 'model', label: 'Model', sortable: true, render: (vehicle) => vehicle.model || '—' },
              { key: 'status', label: 'Availability', render: (vehicle) => <Badge status={vehicle.status} /> },
              {
                key: 'maintenance',
                label: 'Maintenance',
                render: (vehicle) => (
                  <Button
                    size="sm"
                    variant={vehicle.status === 'maintenance' ? 'accent' : 'secondary'}
                    loading={maintenanceMut.loading}
                    onClick={() => maintenanceMut.mutate({
                      vehicleId: vehicle.id,
                      underMaintenance: vehicle.status !== 'maintenance',
                    })}
                  >
                    {vehicle.status === 'maintenance' ? 'Return to service' : 'Mark maintenance'}
                  </Button>
                ),
              },
            ]}
          />
        </Card>
      )}

      {activeTab === 'breakdowns' && (
        <Card title="Vehicle Breakdowns" accent>
          {breakdownsRes.error ? <p className="text-sm text-danger">{breakdownsRes.error}</p> : (
            <Table
              data={vehicleBreakdowns}
              keyField="id"
              columns={[
                { key: 'vehicle_id', label: 'Vehicle', render: (item) => vehicleById[item.vehicle_id]?.vehicle_number || `#${item.vehicle_id}` },
                { key: 'description', label: 'Description' },
                { key: 'reported_at', label: 'Reported', render: (item) => formatDate(item.reported_at) },
                { key: 'status', label: 'Status', render: (item) => <Badge status={item.status} /> },
                {
                  key: 'actions',
                  label: 'Action',
                  render: (item) => item.status === 'resolved'
                    ? '—'
                    : <Button size="sm" variant="accent" loading={resolveMut.loading} onClick={() => resolveMut.mutate(item.id)}>Resolve</Button>,
                },
              ]}
            />
          )}
        </Card>
      )}

      {activeTab === 'expenses' && (
        <Card title="Vehicle Expenses" accent>
          {expensesRes.error ? <p className="text-sm text-danger">{expensesRes.error}</p> : (
            <Table
              data={vehicleExpenses}
              keyField="id"
              columns={[
                { key: 'expense_date', label: 'Date', render: (item) => formatDate(item.expense_date) },
                { key: 'vehicle_id', label: 'Vehicle', render: (item) => vehicleById[item.vehicle_id]?.vehicle_number || `#${item.vehicle_id}` },
                { key: 'expense_type', label: 'Type', sortable: true },
                { key: 'description', label: 'Description' },
                { key: 'amount', label: 'Amount', render: (item) => formatRupees(item.amount) },
              ]}
            />
          )}
        </Card>
      )}

      {breakdownOpen && (
        <Modal open onClose={() => setBreakdownOpen(false)} title="Report Vehicle Breakdown">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              breakdownMut.mutate({
                vehicle_id: Number(breakdownForm.vehicle_id),
                description: breakdownForm.description,
              });
            }}
          >
            <Select
              label="Vehicle"
              value={breakdownForm.vehicle_id}
              onChange={(event) => setBreakdownForm((form) => ({ ...form, vehicle_id: event.target.value }))}
              options={vehicles.map((vehicle) => ({ value: vehicle.id, label: `${vehicle.vehicle_number} · ${vehicle.vehicle_type}` }))}
              required
            />
            <Input
              label="Issue description"
              value={breakdownForm.description}
              onChange={(event) => setBreakdownForm((form) => ({ ...form, description: event.target.value }))}
              required
            />
            <div className="flex justify-end"><Button type="submit" loading={breakdownMut.loading}>Submit Breakdown</Button></div>
          </form>
        </Modal>
      )}

      {expenseOpen && (
        <Modal open onClose={() => setExpenseOpen(false)} title="Record Vehicle Expense">
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              expenseMut.mutate(expenseForm);
            }}
          >
            <Select
              label="Vehicle"
              value={expenseForm.vehicle_id}
              onChange={(event) => setExpenseForm((form) => ({ ...form, vehicle_id: event.target.value }))}
              options={vehicles.map((vehicle) => ({ value: vehicle.id, label: `${vehicle.vehicle_number} · ${vehicle.vehicle_type}` }))}
              required
            />
            <Input label="Expense type" value={expenseForm.expense_type} onChange={(event) => setExpenseForm((form) => ({ ...form, expense_type: event.target.value }))} required />
            <Input label="Amount (₹)" type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={(event) => setExpenseForm((form) => ({ ...form, amount: event.target.value }))} required />
            <Input label="Description" value={expenseForm.description} onChange={(event) => setExpenseForm((form) => ({ ...form, description: event.target.value }))} required />
            <Input label="Expense date" type="date" value={expenseForm.expense_date} onChange={(event) => setExpenseForm((form) => ({ ...form, expense_date: event.target.value }))} required />
            <div className="flex justify-end"><Button type="submit" loading={expenseMut.loading}>Save Expense</Button></div>
          </form>
        </Modal>
      )}
    </div>
  );
}
