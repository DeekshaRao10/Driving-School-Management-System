import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { signInSchema } from '../services/validators';
import { getHomeRoute } from '../services/roles';
import { getApiErrorMessage } from '../services/api';
import AuthLayout from '../components/layout/AuthLayout';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@firstgear.in', pass: 'admin123', color: 'bg-primary' },
  { label: 'Instructor', email: 'instructor@firstgear.in', pass: 'instructor123', color: 'bg-lilac' },
  { label: 'Pending Inst.', email: 'newinstructor@firstgear.in', pass: 'instructor123', color: 'bg-warn' },
  { label: 'Student', email: 'student@firstgear.in', pass: 'student123', color: 'bg-accent' },
  { label: 'New Student', email: 'newstudent@firstgear.in', pass: 'student123', color: 'bg-info text-white' },
];

export default function SignIn() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: location.state?.email || '',
      password: '',
    },
  });

  if (isAuthenticated && user) {
    return <Navigate to={getHomeRoute(user)} replace />;
  }

  const onSubmit = async (values) => {
    setServerError('');
    setSubmitting(true);
    try {
      const signedInUser = await login(values);
      const home = getHomeRoute(signedInUser);
      const from = location.state?.from;
      const canReturnToFrom =
        from &&
        home === '/dashboard' &&
        !from.startsWith('/signin') &&
        !from.startsWith('/signup');
      navigate(canReturnToFrom ? from : home, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (acc) => {
    setServerError('');
    setValue('email', acc.email, { shouldValidate: true });
    setValue('password', acc.pass, { shouldValidate: true });
  };

  return (
    <AuthLayout
      accent="bg-primary"
      title="Sign in to FirstGear"
      subtitle="Enter your email and password to continue."
    >
      {serverError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border border-danger/25 bg-danger/10 px-3.5 py-2.5 text-sm font-semibold text-danger"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="you@firstgear.in"
          autoComplete="email"
          required
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
          required
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full !bg-[#E52521] !border-[#E52521] !shadow-[0_6px_16px_-4px_rgba(229,37,33,0.4)]"
          loading={submitting}
        >
          Sign In
        </Button>
      </form>

      <p className="mt-5 text-center text-sm font-medium">
        New here?{' '}
        <Link to="/signup" className="font-extrabold underline decoration-2 underline-offset-2">
          Create an account
        </Link>
      </p>

      {USE_MOCKS && (
        <div className="mt-6 border-t border-ink/10 pt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink/50 mb-2">
            Quick-fill Demo Accounts
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => fillDemo(acc)}
                className="rounded-full border border-ink/15 bg-paper px-3 py-1 text-xs font-semibold text-ink hover:bg-primary hover:text-white hover:border-primary transition-colors cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
