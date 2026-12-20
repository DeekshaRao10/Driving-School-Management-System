import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { instructorProfileSchema } from '../../services/validators';
import Select from './Select';
import Button from './Button';

export default function InstructorProfileForm({ onSubmit, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(instructorProfileSchema),
    defaultValues: { gender: 'male' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
      <p className="text-sm text-ink/60">
        The current backend records your gender and contact details. An admin must approve your account before you can use instructor features.
      </p>
      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        Submit Profile for Admin Approval
      </Button>
    </form>
  );
}
