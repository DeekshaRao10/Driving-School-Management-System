import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Clock, XCircle, RefreshCw, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import { authApi } from '../../services/api';
import { getHomeRoute } from '../../services/roles';
import logoSvg from '../../assets/logo.svg';
import Button from '../common/Button';
import Badge from '../common/Badge';

export default function PendingApproval() {
  const { user, refreshUser, logout } = useAuth();
  const [checking, setChecking] = useState(false);

  const { data: profile } = useFetch(
    () => authApi.getMyInstructorProfile(),
    [user?.id],
    { enabled: Boolean(user?.role === 'instructor' && user?.profile_completed) }
  );

  if (!user) return <Navigate to="/signin" replace />;
  if (user.role !== 'instructor' || user.approval_status === 'approved') {
    return <Navigate to={getHomeRoute(user)} replace />;
  }
  if (!user.profile_completed) {
    return <Navigate to="/complete-profile" replace />;
  }

  const isRejected = user.approval_status === 'rejected';

  const handleRefresh = async () => {
    setChecking(true);
    try {
      const updated = await refreshUser();
      if (updated?.approval_status === 'approved') {
        toast.success('Your account has been approved!');
      } else {
        toast('Still awaiting admin review', { icon: '⏳' });
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-xl rounded-md border-[3px] border-ink bg-lilac p-6 sm:p-8 shadow-[6px_6px_0_0_#000] space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={logoSvg} alt="FirstGear logo" className="h-10 w-10" />
            <div>
              <p className="font-display text-lg font-extrabold leading-none">FirstGear</p>
              <p className="text-xs font-bold uppercase text-ink/75">Instructor Verification</p>
            </div>
          </div>
          <Badge status={user.approval_status} />
        </div>

        <div className="rounded-md border-[3px] border-ink bg-card p-5 space-y-3 shadow-[4px_4px_0_0_#000]">
          <div className="flex items-start gap-3">
            {isRejected ? (
              <XCircle className="h-6 w-6 text-danger shrink-0 mt-0.5" />
            ) : (
              <Clock className="h-6 w-6 text-warn shrink-0 mt-0.5" />
            )}
            <div>
              <h1 className="font-display text-xl font-extrabold">
                {isRejected ? 'Application not approved' : 'Profile under review'}
              </h1>
              <p className="text-sm font-medium text-ink/80 mt-1">
                {isRejected
                  ? 'Please contact the FirstGear office in Pune for further details.'
                  : 'Your profile is under review. An admin will approve your account before you can see assigned lessons.'}
              </p>
              {isRejected && user.rejection_reason && (
                <div className="mt-3 rounded border-2 border-ink bg-danger/10 p-3 text-sm font-bold text-danger">
                  Reason: {user.rejection_reason}
                </div>
              )}
            </div>
          </div>
        </div>

        {profile && (
          <div className="rounded-md border-[3px] border-ink bg-white p-5 space-y-3">
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-ink/70">
              Submitted Profile (Read-Only)
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs font-bold text-ink/60 uppercase">Name</dt>
                <dd className="font-bold">{profile.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/60 uppercase">Phone</dt>
                <dd className="font-mono font-bold">{profile.phone}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/60 uppercase">Licence Number</dt>
                <dd className="font-mono font-bold">{profile.licence_number}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/60 uppercase">Experience</dt>
                <dd className="font-bold">{profile.experience_years} years</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/60 uppercase">Shift</dt>
                <dd className="font-bold capitalize">{profile.shift}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-ink/60 uppercase">Vehicle Types</dt>
                <dd className="font-bold capitalize">{(profile.vehicle_types || []).join(', ')}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold text-ink/60 uppercase">Address</dt>
                <dd className="font-medium">{profile.address}</dd>
              </div>
            </dl>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="primary" onClick={handleRefresh} loading={checking}>
            <RefreshCw className="h-4 w-4" />
            Refresh Status
          </Button>
          <Button variant="secondary" onClick={logout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}
