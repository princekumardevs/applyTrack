import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from './Loader';

const PublicRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <Loader />;

  if (isAuthenticated) {
    // Redirect logged-in users to their dashboard
    const dashboard = user?.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';
    return <Navigate to={dashboard} />;
  }

  return children;
};

export default PublicRoute;
