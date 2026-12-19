import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { breakdownSchema } from '../../services/validators';
import Select from './Select';
import Textarea from './Textarea';
import Button from './Button';

export default function BreakdownForm({ vehicles = [], defaultVehicleId, onSubmit, onCancel, loading = false }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(breakdownSchema),
    defaultValues: {
      vehicle_id: defaultVehicleId || vehicles[0]?.id || '',
      description: '',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Affected Vehicle"
        required
        error={errors.vehicle_id?.message}
        options={vehicles.map((v) => ({
          value: v.id,
          label: `${v.vehicle_number} — ${v.model} (${v.status})`,
        }))}
        {...register('vehicle_id')}
      />
      <Textarea
        label="What happened?"
        placeholder="e.g. Starter motor not cranking at Kothrud stand..."
        rows={3}
        required
        error={errors.description?.message}
        {...register('description')}
      />
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="danger" loading={loading}>
          Report Breakdown & Alert Office
        </Button>
      </div>
    </form>
  );
}
