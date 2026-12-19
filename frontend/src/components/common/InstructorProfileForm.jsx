import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { instructorProfileSchema } from '../../services/validators';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';
import Button from './Button';

export default function InstructorProfileForm({ onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(instructorProfileSchema),
    defaultValues: {
      gender: 'male',
      licence_number: '',
      experience_years: 2,
      vehicle_types: ['car'],
      shift: 'morning',
      address: '',
    },
  });

  const vehicleTypes = watch('vehicle_types') || [];

  const toggleVehicleType = (type) => {
    const next = vehicleTypes.includes(type)
      ? vehicleTypes.filter((t) => t !== type)
      : [...vehicleTypes, type];
    setValue('vehicle_types', next, { shouldValidate: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Gender"
          required
          error={errors.gender?.message}
          options={[
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'other', label: 'Other' },
          ]}
          {...register('gender')}
        />
        <Input
          label="Years of Experience"
          type="number"
          min="0"
          max="50"
          required
          error={errors.experience_years?.message}
          {...register('experience_years')}
        />
      </div>

      <Input
        label="Driving Licence Number"
        placeholder="MH1220180012345"
        required
        error={errors.licence_number?.message}
        {...register('licence_number')}
      />

      <div>
        <label className="block text-sm font-bold mb-1.5">
          Vehicle Types Taught <span className="text-danger">*</span>
        </label>
        <div className="flex flex-wrap gap-3">
          {[
            { key: 'car', label: 'Dual-Control Car' },
            { key: 'scooter', label: 'Two-Wheeler / Scooter' },
          ].map((v) => {
            const active = vehicleTypes.includes(v.key);
            return (
              <button
                key={v.key}
                type="button"
                onClick={() => toggleVehicleType(v.key)}
                className={`min-h-[44px] px-4 py-2 rounded-full border text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-primary border-primary text-white shadow-[0_6px_14px_-4px_rgba(15,118,110,0.3)]'
                    : 'bg-white border-ink/15 text-ink'
                }`}
              >
                {active ? '✓ ' : ''}
                {v.label}
              </button>
            );
          })}
        </div>
        {errors.vehicle_types && (
          <p className="text-xs font-bold text-danger mt-1">{errors.vehicle_types.message}</p>
        )}
      </div>

      <Select
        label="Preferred Shift"
        required
        error={errors.shift?.message}
        options={[
          { value: 'morning', label: 'Morning (6:00 AM – 1:00 PM)' },
          { value: 'evening', label: 'Evening (1:00 PM – 8:00 PM)' },
        ]}
        {...register('shift')}
      />

      <Textarea
        label="Pune Residential Address"
        placeholder="Area, Street, Pune"
        rows={2}
        required
        error={errors.address?.message}
        {...register('address')}
      />

      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        Submit Profile for Admin Approval
      </Button>
    </form>
  );
}
