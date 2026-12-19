import useAuth from '../../hooks/useAuth';
import ErrorPage from '../common/ErrorPage';

export default function RoleRoute({ allow = [], children }) {
  const { user } = useAuth();
  if (!user || !allow.includes(user.role)) {
    return <ErrorPage code={403} />;
  }
  return children;
}
