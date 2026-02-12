import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import JobList from '../components/candidate/JobList';
import Loader from '../components/common/Loader';

const STATUS_BADGE = {
  applied: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-amber-100 text-amber-700',
  interview: 'bg-purple-100 text-purple-700',
  hired: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};

const STAT_CARDS = [
  { key: 'total', label: 'Total Applications', color: 'from-primary-500 to-primary-600' },
  { key: 'applied', label: 'Applied', color: 'from-blue-500 to-blue-600' },
  { key: 'shortlisted', label: 'Shortlisted', color: 'from-amber-500 to-amber-600' },
  { key: 'interview', label: 'Interview', color: 'from-purple-500 to-purple-600' },
  { key: 'hired', label: 'Hired', color: 'from-green-500 to-green-600' },
  { key: 'rejected', label: 'Rejected', color: 'from-red-500 to-red-600' },
];

const CandidateDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, applied: 0, shortlisted: 0, interview: 0, hired: 0, rejected: 0 });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/applications/me');
      const apps = res.data.applications;
      setRecentApplications(apps.slice(0, 5));
      setStats({
        total: apps.length,
        applied: apps.filter(a => a.status === 'Applied').length,
        shortlisted: apps.filter(a => a.status === 'Shortlisted').length,
        interview: apps.filter(a => a.status === 'Interview').length,
        hired: apps.filter(a => a.status === 'Hired').length,
        rejected: apps.filter(a => a.status === 'Rejected').length,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.name}</h1>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map(({ key, label, color }) => (
          <div key={key} className="bg-white rounded-2xl shadow-md shadow-slate-200/50 border border-slate-100 p-5 text-center hover:shadow-lg transition-shadow">
            <h3 className={`text-3xl font-extrabold bg-gradient-to-r ${color} bg-clip-text text-transparent`}>{stats[key]}</h3>
            <p className="text-sm text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Recent Applications */}
      <section className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">Recent Applications</h2>
          <Link to="/candidate/applications" className="px-4 py-2 text-sm font-semibold text-primary-600 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
            View All
          </Link>
        </div>
        {recentApplications.length === 0 ? (
          <p className="text-slate-500 text-center py-10">No applications yet. Start applying to jobs!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Job Title</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentApplications.map(app => (
                  <tr key={app._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{app.job?.title}</td>
                    <td className="px-6 py-4 text-slate-600">{app.job?.recruiter?.name}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-semibold ${STATUS_BADGE[app.status.toLowerCase()] || 'bg-slate-100 text-slate-600'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Browse Jobs */}
      <section>
        <h2 className="text-xl font-bold text-slate-900 mb-4">Browse Jobs</h2>
        <JobList limit={5} />
      </section>
    </div>
  );
};

export default CandidateDashboard;
