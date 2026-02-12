import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="navbar-brand">ApplyTrack</Link>

        <div className="navbar-links">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-link">Register</Link>
            </>
          ) : user?.role === 'candidate' ? (
            <>
              <Link to="/candidate/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/candidate/applications" className="nav-link">My Applications</Link>
              <button onClick={handleLogout} className="btn btn-logout">Logout</button>
            </>
          ) : (
            <>
              <Link to="/recruiter/dashboard" className="nav-link">Dashboard</Link>
              <Link to="/recruiter/companies" className="nav-link">Companies</Link>
              <Link to="/recruiter/jobs" className="nav-link">My Jobs</Link>
              <Link to="/recruiter/create-job" className="nav-link">Post Job</Link>
              <button onClick={handleLogout} className="btn btn-logout">Logout</button>
            </>
          )}
        </div>
      </nav>
      {isAuthenticated && user && !user.emailVerified && (
        <div className="email-verification-banner">
          Please verify your email address. Check your inbox for a verification link.
        </div>
      )}
    </>
  );
};

export default Navbar;
