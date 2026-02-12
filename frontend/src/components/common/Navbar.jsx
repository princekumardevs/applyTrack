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
      <nav className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-extrabold text-white tracking-tight flex items-center gap-1.5">
            <span className="bg-gradient-to-r from-primary-400 to-violet-400 bg-clip-text text-transparent">Apply</span>
            <span>Track</span>
          </Link>

          <div className="flex items-center gap-1">
            {!isAuthenticated ? (
              <>
                <Link to="/login" className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors shadow-sm shadow-primary-500/25">
                  Register
                </Link>
              </>
            ) : user?.role === 'candidate' ? (
              <>
                <Link to="/candidate/dashboard" className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors">
                  Dashboard
                </Link>
                <Link to="/candidate/applications" className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors">
                  My Applications
                </Link>
                <button onClick={handleLogout} className="ml-2 px-3.5 py-1.5 text-sm font-medium text-slate-400 border border-slate-700 rounded-lg hover:text-red-400 hover:border-red-400/50 transition-colors">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/recruiter/dashboard" className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors">
                  Dashboard
                </Link>
                <Link to="/recruiter/companies" className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors">
                  Companies
                </Link>
                <Link to="/recruiter/jobs" className="px-3.5 py-2 text-sm font-medium text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors">
                  My Jobs
                </Link>
                <Link to="/recruiter/create-job" className="px-3.5 py-2 text-sm font-medium text-primary-300 hover:text-primary-200 rounded-lg hover:bg-primary-500/10 transition-colors">
                  Post Job
                </Link>
                <button onClick={handleLogout} className="ml-2 px-3.5 py-1.5 text-sm font-medium text-slate-400 border border-slate-700 rounded-lg hover:text-red-400 hover:border-red-400/50 transition-colors">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
      {isAuthenticated && user && !user.emailVerified && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 text-center py-2.5 px-4 text-sm font-medium">
          Please verify your email address. Check your inbox for a verification link.
        </div>
      )}
    </>
  );
};

export default Navbar;
