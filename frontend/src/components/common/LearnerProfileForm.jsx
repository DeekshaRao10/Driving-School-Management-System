import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Car, Bike, Lock } from 'lucide-react';
import { learnerProfileSchema } from '../../services/validators';
import { coursesApi } from '../../services/api';
import { COURSE_CARD_COLORS } from '../../services/constants';
import { formatINR } from '../../services/format';
import useFetch from '../../hooks/useFetch';
import Textarea from './Textarea';
import Button from './Button';

export default function LearnerProfileForm({ onSubmit, loading }) {
  const { data: coursesData, loading: loadingCourses } = useFetch(() => coursesApi.list(), []);
  const courses = coursesData?.items || [];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(learnerProfileSchema),
    defaultValues: { address: '', course_id: '' },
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
            {courses.map((course, idx) => {
              const isSelected = selectedCourseId === Number(course.id);
              const Icon = course.vehicle_type === 'scooter' ? Bike : Car;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setValue('course_id', course.id, { shouldValidate: true })}
                  className={`text-left rounded-md border-[3px] border-ink p-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? `${COURSE_CARD_COLORS[idx % COURSE_CARD_COLORS.length]} shadow-[4px_4px_0_0_#000]`
                      : 'bg-white hover:bg-muted/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm">{course.name}</span>
                    <Icon className="h-4 w-4 shrink-0" />
                  </div>
                  <p className="font-mono text-base font-bold mt-1">{formatINR(course.fee)}</p>
                  <p className="text-xs font-medium text-ink/75 mt-0.5">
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

      {/* Disabled coming-soon document card per Section 4.4 */}
      <div className="rounded-md border-[3px] border-dashed border-ink/50 bg-muted/70 p-4 flex items-center justify-between gap-3 opacity-80">
        <div>
          <p className="text-sm font-bold">Documents Upload (ID / Address Proof)</p>
          <p className="text-xs text-ink/70">Coming soon — office staff will verify paperwork at your first visit.</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold uppercase shrink-0">
          <Lock className="h-3 w-3" /> Coming soon
        </span>
      </div>

      <Button type="submit" variant="accent" className="w-full" loading={loading}>
        Complete Learner Profile
      </Button>
    </form>
  );
}
