import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Car, Bike } from 'lucide-react';
import { learnerProfileSchema } from '../../services/validators';
import { publicApi } from '../../services/api';
import { formatINR } from '../../services/format';
import useFetch from '../../hooks/useFetch';
import Textarea from './Textarea';
import Button from './Button';

export default function LearnerProfileForm({ onSubmit, loading }) {
  const { data: coursesData, loading: loadingCourses } = useFetch(
    () => publicApi.getCourses(),
    []
  );
  const courses = coursesData?.items || [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(learnerProfileSchema),
    defaultValues: {
      address: '',
      course_id: sessionStorage.getItem('fg_preferred_course_id') || '',
    },
  });

  const selectedCourseId = Number(watch('course_id'));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Textarea
        label="Pune Home / Pickup Address"
        placeholder="Flat / House no., Building, Area (e.g. Kothrud, Pune)"
        rows={3}
        required
        error={errors.address?.message}
        {...register('address')}
      />

      <div>
        <label className="block text-sm font-bold mb-2">
          Select Driving Course <span className="text-danger">*</span>
        </label>
        {loadingCourses ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-md border-[3px] border-ink bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {courses.map((course) => {
              const isSelected = selectedCourseId === Number(course.id);
              const Icon = course.vehicle_type === 'scooter' ? Bike : Car;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setValue('course_id', course.id, { shouldValidate: true })}
                  className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-primary border-primary text-white shadow-[0_8px_20px_-6px_rgba(165,42,42,0.35)]'
                      : 'bg-paper border-ink/12 hover:bg-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm">{course.name}</span>
                    <Icon className="h-4 w-4 shrink-0" />
                  </div>
                  <p className="font-mono text-base font-bold mt-1">{formatINR(course.fee)}</p>
                  <p className={`text-xs font-medium mt-0.5 ${isSelected ? 'text-white/80' : 'text-ink/60'}`}>
                    {course.total_lessons} × {course.lesson_duration} min
                  </p>
                </button>
              );
            })}
          </div>
        )}
        {errors.course_id && (
          <p className="text-xs font-bold text-danger mt-1.5">{errors.course_id.message}</p>
        )}
      </div>

      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        Complete Learner Profile
      </Button>
    </form>
  );
}
