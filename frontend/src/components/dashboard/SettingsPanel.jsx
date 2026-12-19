import { useState, useMemo } from 'react';
import { RotateCcw, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { settingsApi } from '../../services/api';
import { toPaise, toRupees } from '../../services/format';
import useFetch from '../../hooks/useFetch';
import useMutation from '../../hooks/useMutation';
import Card from '../common/Card';
import Input from '../common/Input';
import Button from '../common/Button';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import Badge from '../common/Badge';

export default function SettingsPanel() {
  const settingsRes = useFetch(() => settingsApi.get(), []);
  const usersRes = useFetch(() => settingsApi.listUsers(), []);

  const [edits, setEdits] = useState(null);
  const [staffOpen, setStaffOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [staff, setStaff] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'admin',
  });

  const baseForm = useMemo(() => {
    if (!settingsRes.data) return null;
    return {
      ...settingsRes.data,
      extra_rupees: toRupees(settingsRes.data.extra_lesson_price),
      refresher_rupees: toRupees(settingsRes.data.refresher_price),
      hourly_rupees: toRupees(settingsRes.data.default_hourly_rate),
    };
  }, [settingsRes.data]);

  const form = edits || baseForm;

  const saveMut = useMutation(
    (payload) => settingsApi.update(payload),
    {
      successMessage: 'Settings saved',
      onSuccess: () => {
        setEdits(null);
        settingsRes.refetch();
      },
    }
  );

  const staffMut = useMutation(
    (payload) => settingsApi.createUser(payload),
    {
      successMessage: 'Staff account created',
      onSuccess: () => {
        setStaffOpen(false);
        setStaff({ full_name: '', email: '', phone: '', password: '', role: 'admin' });
        usersRes.refetch();
      },
    }
  );

  const resetMut = useMutation(() => settingsApi.resetDemo(), {
    successMessage: 'Demo data reset to factory seed',
    onSuccess: () => {
      setResetOpen(false);
      window.location.reload();
    },
  });

  if (!form) return null;

  const set = (k, v) => setEdits((p) => ({ ...(p || form), [k]: v }));

  return (
    <div className="space-y-6">
      <Card
        title="School, Pricing & Business Rules"
        subtitle="All rates and rules across the app read from these settings."
        accent
        action={
          <Button size="sm" variant="danger" onClick={() => setResetOpen(true)}>
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </Button>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMut.mutate({
              school_name: form.school_name,
              school_address: form.school_address,
              school_phone: form.school_phone,
              gstin: form.gstin,
              extra_lesson_price: toPaise(form.extra_rupees),
              refresher_price: toPaise(form.refresher_rupees),
              default_hourly_rate: toPaise(form.hourly_rupees),
              gst_percent: Number(form.gst_percent),
              payment_plan_split: Number(form.payment_plan_split),
              reminder_hours_before: Number(form.reminder_hours_before),
              shifts: form.shifts,
            });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="School Name" value={form.school_name} onChange={(e) => set('school_name', e.target.value)} />
            <Input label="GSTIN" value={form.gstin} onChange={(e) => set('gstin', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Address (for Invoices)" value={form.school_address} onChange={(e) => set('school_address', e.target.value)} />
            <Input label="Office Phone" value={form.school_phone} onChange={(e) => set('school_phone', e.target.value)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Extra Lesson Price (₹)" type="number" value={form.extra_rupees} onChange={(e) => set('extra_rupees', e.target.value)} />
            <Input label="Refresher Price (₹)" type="number" value={form.refresher_rupees} onChange={(e) => set('refresher_rupees', e.target.value)} />
            <Input label="Default Instructor Rate (₹/hr)" type="number" value={form.hourly_rupees} onChange={(e) => set('hourly_rupees', e.target.value)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="GST % (Tuition only)" type="number" value={form.gst_percent} onChange={(e) => set('gst_percent', e.target.value)} />
            <Input label="Joining Payment Split %" type="number" value={form.payment_plan_split} onChange={(e) => set('payment_plan_split', e.target.value)} />
            <Input label="Reminder Lead Time (hrs)" type="number" value={form.reminder_hours_before} onChange={(e) => set('reminder_hours_before', e.target.value)} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-ink/12 bg-paper p-3.5 space-y-2">
              <p className="text-xs font-extrabold uppercase">Morning Shift</p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Start"
                  type="time"
                  value={form.shifts?.morning?.start || '06:00'}
                  onChange={(e) =>
                    set('shifts', { ...form.shifts, morning: { ...form.shifts.morning, start: e.target.value } })
                  }
                />
                <Input
                  label="End"
                  type="time"
                  value={form.shifts?.morning?.end || '13:00'}
                  onChange={(e) =>
                    set('shifts', { ...form.shifts, morning: { ...form.shifts.morning, end: e.target.value } })
                  }
                />
              </div>
            </div>
            <div className="rounded-xl border border-ink/12 bg-paper p-3.5 space-y-2">
              <p className="text-xs font-extrabold uppercase">Evening Shift</p>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Start"
                  type="time"
                  value={form.shifts?.evening?.start || '13:00'}
                  onChange={(e) =>
                    set('shifts', { ...form.shifts, evening: { ...form.shifts.evening, start: e.target.value } })
                  }
                />
                <Input
                  label="End"
                  type="time"
                  value={form.shifts?.evening?.end || '20:00'}
                  onChange={(e) =>
                    set('shifts', { ...form.shifts, evening: { ...form.shifts.evening, end: e.target.value } })
                  }
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="primary" loading={saveMut.loading}>
              Save Settings
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title="Staff & User Accounts"
        subtitle="Create office admin accounts (public admin sign-up is disabled)."
        accent
        action={
          <Button size="sm" variant="accent" onClick={() => setStaffOpen(true)}>
            <UserPlus className="h-4 w-4" /> Add Staff / Admin
          </Button>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(usersRes.data?.items || []).map((u) => (
            <div key={u.id} className="rounded-xl border border-ink/12 bg-paper p-3.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{u.full_name}</p>
                <p className="text-xs font-mono text-ink/70 truncate">{u.email}</p>
              </div>
              <Badge color={u.role === 'admin' ? 'primary' : u.role === 'instructor' ? 'lilac' : 'accent'}>
                {u.role}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={staffOpen} onClose={() => setStaffOpen(false)} title="Create Staff / Admin Account" size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (staff.password.length < 8) {
              toast.error('Password must be at least 8 characters');
              return;
            }
            staffMut.mutate(staff);
          }}
          className="space-y-4"
        >
          <Input label="Full Name" required value={staff.full_name} onChange={(e) => setStaff((s) => ({ ...s, full_name: e.target.value }))} />
          <Input label="Email" type="email" required value={staff.email} onChange={(e) => setStaff((s) => ({ ...s, email: e.target.value }))} />
          <Input label="Phone" required value={staff.phone} onChange={(e) => setStaff((s) => ({ ...s, phone: e.target.value }))} />
          <Input label="Password" type="password" required value={staff.password} onChange={(e) => setStaff((s) => ({ ...s, password: e.target.value }))} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setStaffOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" loading={staffMut.loading}>Create Admin</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => resetMut.mutate()}
        loading={resetMut.loading}
        title="Reset Demo Data?"
        message="This restores all localStorage mock data (learners, lessons, fleet, invoices) back to the original Pune seed."
        confirmLabel="Reset Everything"
      />
    </div>
  );
}
