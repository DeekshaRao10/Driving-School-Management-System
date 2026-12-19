import { BookOpen, Car, Clock, Users } from 'lucide-react';
import { publicApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import Card from '../common/Card';
import Skeleton from '../common/Skeleton';

export default function SettingsPanel() {
  const infoRes = useFetch(() => publicApi.getInfo(), []);

  if (infoRes.loading) return <Skeleton variant="cards" rows={2} />;
  if (infoRes.error) {
    return (
      <Card>
        <h2 className="font-display text-xl font-extrabold">School information unavailable</h2>
        <p className="mt-2 text-sm text-danger">{infoRes.error}</p>
      </Card>
    );
  }

  const info = infoRes.data;
  const metrics = [
    { label: 'Cars', value: info.cars, icon: Car },
    { label: 'Scooters', value: info.scooters, icon: Car },
    { label: 'Instructors', value: info.instructors, icon: Users },
    { label: 'Courses', value: info.courses, icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">
          Backend-provided school profile
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold">Settings & School Information</h2>
        <p className="mt-1 text-sm font-medium text-ink/60">
          Current settings endpoints are not exposed by this backend. These values are live from its public information endpoint.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink/50">{label}</p>
              <p className="mt-2 font-display text-2xl font-extrabold">{value}</p>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blush text-primary">
              <Icon className="h-5 w-5" />
            </span>
          </Card>
        ))}
      </div>

      <Card title="Lesson Operating Hours" accent>
        <div className="flex items-center gap-3 rounded-xl border border-ink/10 bg-paper p-4">
          <Clock className="h-5 w-5 text-primary" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink/50">Available hours</p>
            <p className="mt-1 font-mono text-lg font-extrabold">{info.lesson_hours}</p>
          </div>
        </div>
      </Card>

      <Card title="Admin configuration" accent>
        <p className="text-sm leading-6 text-ink/70">
          Editing GST settings, school contact details, staff accounts, and pricing requires backend support.
          This screen intentionally avoids saving placeholder values or calling routes that are not available.
        </p>
      </Card>
    </div>
  );
}
