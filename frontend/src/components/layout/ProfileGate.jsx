import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLES } from '../../services/constants';

export default function ProfileGate({ children }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/signin" replace />;
  if (user.role === ROLES.ADMIN) return children;
  if (!user.profile_completed) return <Navigate to="/complete-profile" replace />;
  if (user.role === ROLES.INSTRUCTOR && user.approval_status !== 'approved') {
    return <Navigate to="/pending-approval" replace />;
  }

  return children;
}
