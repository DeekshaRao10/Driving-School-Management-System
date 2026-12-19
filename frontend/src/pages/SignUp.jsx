import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { GraduationCap, Car } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { signUpSchema } from '../services/validators';
import { getHomeRoute } from '../services/roles';
import { getApiErrorMessage } from '../services/api';
import AuthLayout from '../components/layout/AuthLayout';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

export default function SignUp() {
  const { user, isAuthenticated, register: registerUser, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);

  const queryRole = searchParams.get('role');
  const queryCourseId = searchParams.get('course_id');
  const queryStart = searchParams.get('start');
  const allowCreate = Boolean(queryRole || queryCourseId || queryStart);
  const initialRole = queryRole === 'instructor' ? 'instructor' : 'student';

  useEffect(() => {
    if (queryCourseId) {
      sessionStorage.setItem('fg_preferred_course_id', queryCourseId);
    }
  }, [queryCourseId]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      role: initialRole,
      full_name: '',
      email: '',
      phone: '',
      password: '',
      confirm_password: '',
    },
  });

  const selectedRole = watch('role');

  if (isAuthenticated && user && !allowCreate) {
    return <Navigate to={getHomeRoute(user)} replace />;
  }

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await registerUser({
        full_name: values.full_name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.role,
      });
      if (isAuthenticated) {
        logout();
      }
      toast.success('Account created. Please sign in.');
      navigate('/signin', { state: { email: values.email }, replace: true });
    } catch (err) {
      const detail = err?.response?.data?.detail;
      if (typeof detail === 'string' && detail.toLowerCase().includes('email')) {
        setError('email', { message: detail });
      } else if (Array.isArray(detail)) {
        detail.forEach((d) => {
          const field = d.loc?.[d.loc.length - 1];
          if (field) setError(field, { message: d.msg || 'Invalid value' });
        });
      } else {
        toast.error(getApiErrorMessage(err, 'Could not create account'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      accent={selectedRole === 'instructor' ? 'bg-lilac' : 'bg-accent'}
      title="Create your account"
      subtitle="Step 1 of 2: Register as a student or driving instructor."
    >
      {isAuthenticated && user && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-blush/50 px-3.5 py-2.5 text-xs">
          <span className="font-semibold text-ink">
            Signed in as <strong>{user.full_name}</strong>
          </span>
          <Link to={getHomeRoute(user)} className="font-bold text-primary underline">
            Go to Dashboard →
          </Link>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <span className="block text-sm font-bold mb-2">
            I am signing up as <span className="text-danger">*</span>
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue('role', 'student', { shouldValidate: true })}
              className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                selectedRole === 'student'
                  ? 'bg-primary border-primary text-white shadow-[0_8px_20px_-6px_rgba(165,42,42,0.35)]'
                  : 'bg-paper border-ink/15 hover:bg-muted/60'
              }`}
            >
              <GraduationCap className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-display text-sm font-extrabold">Student</p>
                <p className={`text-[11px] font-medium ${selectedRole === 'student' ? 'text-white/80' : 'text-ink/60'}`}>
                  Book lessons & tests
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setValue('role', 'instructor', { shouldValidate: true })}
              className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                selectedRole === 'instructor'
                  ? 'bg-primary border-primary text-white shadow-[0_8px_20px_-6px_rgba(165,42,42,0.35)]'
                  : 'bg-paper border-ink/15 hover:bg-muted/60'
              }`}
            >
              <Car className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-display text-sm font-extrabold">Instructor</p>
                <p className={`text-[11px] font-medium ${selectedRole === 'instructor' ? 'text-white/80' : 'text-ink/60'}`}>
                  Requires admin approval
                </p>
              </div>
            </button>
          </div>
          {errors.role && (
            <p className="text-xs font-bold text-danger mt-1">{errors.role.message}</p>
          )}
        </div>

        <Input
          label="Full Name"
          placeholder="e.g. Aarav Kulkarni"
          required
          error={errors.full_name?.message}
          {...register('full_name')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email"
            type="email"
            placeholder="name@example.com"
            required
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Phone Number"
            placeholder="9823012345"
            required
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Password"
            type="password"
            placeholder="Min 8 chars + number"
            required
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            required
            error={errors.confirm_password?.message}
            {...register('confirm_password')}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          loading={submitting}
        >
          Create Account
        </Button>
      </form>

      <p className="mt-5 text-center text-sm font-medium">
        Already registered?{' '}
        <Link to="/signin" className="font-extrabold underline decoration-2 underline-offset-2">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
