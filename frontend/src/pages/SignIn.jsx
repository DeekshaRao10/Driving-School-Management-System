import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { signInSchema } from '../services/validators';
import { getHomeRoute } from '../services/roles';
import { getApiErrorMessage } from '../services/api';
import AuthLayout from '../components/layout/AuthLayout';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

export default function SignIn() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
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
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          autoComplete="current-password"
          required
          error={errors.password?.message}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/55 hover:text-primary hover:bg-blush/50 transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          {...register('password')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full"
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
    </AuthLayout>
  );
}
