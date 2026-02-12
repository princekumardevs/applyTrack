import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Loader from '../components/common/Loader';

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ totalJobs: 0, totalApplicants: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/jobs/my');
      const myJobs = res.data.jobs;
      setJobs(myJobs);
      setStats({ totalJobs: myJobs.length, totalApplicants: 0 });

      let totalApplicants = 0;
      for (const job of myJobs) {
        try {
          const appRes = await api.get(`/applications/job/${job._id}`);
          totalApplicants += appRes.data.applications.length;
        } catch { /* skip */ }
      }
      setStats(prev => ({ ...prev, totalApplicants }));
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

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-md shadow-slate-200/50 border border-slate-100 p-6 text-center hover:shadow-lg transition-shadow">
          <h3 className="text-4xl font-extrabold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">{stats.totalJobs}</h3>
          <p className="text-sm text-slate-500 mt-1">Jobs Posted</p>
        </div>
        <div className="bg-white rounded-2xl shadow-md shadow-slate-200/50 border border-slate-100 p-6 text-center hover:shadow-lg transition-shadow">
          <h3 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">{stats.totalApplicants}</h3>
          <p className="text-sm text-slate-500 mt-1">Total Applicants</p>
        </div>
      </div>

      {/* Job Postings */}
      <section className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-900">My Job Postings</h2>
          <Link to="/recruiter/create-job" className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-md shadow-primary-500/25 hover:-translate-y-0.5 transition-all">
            Post New Job
          </Link>
        </div>

        {jobs.length === 0 ? (
          <p className="text-slate-500 text-center py-10">No jobs posted yet. Create your first job posting!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Posted</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map(job => (
                  <tr key={job._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{job.title}</td>
                    <td className="px-6 py-4 text-slate-600">{job.location}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <Link to={`/recruiter/applicants/${job._id}`} className="px-3 py-1.5 text-xs font-semibold text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                        View Applicants
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default RecruiterDashboard;
