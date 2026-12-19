import { Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useMutation from '../../hooks/useMutation';
import { authApi } from '../../services/api';
import { getHomeRoute } from '../../services/roles';
import AuthLayout from '../layout/AuthLayout';
import LearnerProfileForm from './LearnerProfileForm';
import InstructorProfileForm from './InstructorProfileForm';
import Button from './Button';

export default function CompleteProfile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const learnerMut = useMutation(
    async (data) => {
      await authApi.createLearnerProfile(data);
      const updated = await refreshUser();
      return updated;
    },
    {
      successMessage: 'Learner profile completed',
      onSuccess: (updated) => navigate(getHomeRoute(updated), { replace: true }),
    }
  );

  const instructorMut = useMutation(
    async (data) => {
      await authApi.createInstructorProfile(data);
      const updated = await refreshUser();
      return updated;
    },
    {
      successMessage: 'Profile submitted for admin approval',
      onSuccess: (updated) => navigate(getHomeRoute(updated), { replace: true }),
    }
  );

  if (!user) return <Navigate to="/signin" replace />;
  if (user.profile_completed) return <Navigate to={getHomeRoute(user)} replace />;

  const isInstructor = user.role === 'instructor';

  return (
    <AuthLayout
      accent={isInstructor ? 'bg-lilac' : 'bg-accent'}
      title="Complete your profile"
      subtitle={`Signed in as ${user.full_name} (${user.email})`}
    >
      <div className="mb-5 flex items-center justify-between gap-2 rounded-md border-[2.5px] border-ink bg-muted px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase">
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-accent px-2 py-0.5">
            <Check className="h-3 w-3" /> Account
          </span>
          <span>→</span>
          <span className="rounded-full border-2 border-ink bg-primary px-2 py-0.5">
            2. Profile
          </span>
        </div>
        <Button size="sm" variant="secondary" onClick={logout}>
          Sign out
        </Button>
      </div>

      {isInstructor ? (
        <InstructorProfileForm
          onSubmit={(vals) => instructorMut.mutate(vals)}
          loading={instructorMut.loading}
        />
      ) : (
        <LearnerProfileForm
          onSubmit={(vals) => learnerMut.mutate(vals)}
          loading={learnerMut.loading}
        />
      )}
    </AuthLayout>
  );
}
