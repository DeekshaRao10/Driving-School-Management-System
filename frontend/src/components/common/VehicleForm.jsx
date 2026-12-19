import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { vehicleSchema } from '../../services/validators';
import Input from './Input';
import Select from './Select';
import Button from './Button';

export default function VehicleForm({ initialData, onSubmit, onCancel, loading = false }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      vehicle_number: initialData?.vehicle_number || '',
      vehicle_type: initialData?.vehicle_type || 'car',
      model: initialData?.model || '',
      fuel_type: initialData?.fuel_type || 'petrol',
      odometer_km: initialData?.odometer_km ?? 0,
      status: initialData?.status || 'available',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Registration Number"
          placeholder="MH12 AB 1234"
          required
          error={errors.vehicle_number?.message}
          {...register('vehicle_number')}
        />
        <Select
          label="Vehicle Type"
          options={[
            { value: 'car', label: 'Dual-Control Car' },
            { value: 'scooter', label: 'Scooter / Two-Wheeler' },
          ]}
          error={errors.vehicle_type?.message}
          {...register('vehicle_type')}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Model"
          placeholder="Maruti Swift (Dual)"
          required
          error={errors.model?.message}
          {...register('model')}
        />
        <Select
          label="Fuel Type"
          options={[
            { value: 'petrol', label: 'Petrol' },
            { value: 'cng', label: 'CNG' },
            { value: 'diesel', label: 'Diesel' },
            { value: 'electric', label: 'Electric' },
          ]}
          {...register('fuel_type')}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Odometer (km)"
          type="number"
          error={errors.odometer_km?.message}
          {...register('odometer_km')}
        />
        <Select
          label="Status"
          options={[
            { value: 'available', label: 'Available' },
            { value: 'maintenance', label: 'Maintenance' },
            { value: 'breakdown', label: 'Breakdown' },
          ]}
          {...register('status')}
        />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="primary" loading={loading}>
          {initialData?.id ? 'Update Vehicle' : 'Add Vehicle'}
        </Button>
      </div>
    </form>
  );
}
