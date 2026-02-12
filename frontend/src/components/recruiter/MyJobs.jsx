import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';

const STATUS_OPTIONS = ['draft', 'active', 'paused', 'closed', 'archived'];

const STATUS_STYLE = {
  draft: 'border-slate-300 text-slate-500',
  active: 'border-green-400 text-green-600',
  paused: 'border-amber-400 text-amber-600',
  closed: 'border-red-400 text-red-600',
  archived: 'border-slate-300 text-slate-400',
};

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => { fetchMyJobs(); }, []);

  const fetchMyJobs = async () => {
    try {
      const res = await api.get('/jobs/my');
      setJobs(res.data.jobs);
    } catch (error) {
      console.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const res = await api.patch(`/jobs/${id}/status`, { status });
      setJobs(prev => prev.map(job => job._id === id ? res.data.job : job));
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to change status');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      const res = await api.post(`/jobs/${id}/duplicate`);
      setJobs(prev => [res.data.job, ...prev]);
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to duplicate job');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(prev => prev.filter(job => job._id !== id));
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to delete job');
    }
  };

  const filteredJobs = filterStatus ? jobs.filter(j => j.status === filterStatus) : jobs;

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">My Job Postings</h2>
        <Link to="/recruiter/create-job"
          className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-md shadow-primary-500/25 hover:-translate-y-0.5 transition-all">
          Post New Job
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            !filterStatus ? 'bg-primary-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All ({jobs.length})
        </button>
        {STATUS_OPTIONS.map(s => {
          const count = jobs.filter(j => j.status === s).length;
          return (
            <button key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                filterStatus === s ? 'bg-primary-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)} ({count})
            </button>
          );
        })}
      </div>

      {/* Table */}
      {filteredJobs.length === 0 ? (
        <p className="text-slate-500 text-center py-10">No jobs found.</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Views</th>
                  <th className="px-6 py-3">Posted</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJobs.map(job => (
                  <tr key={job._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-900">{job.title}</span>
                      <br />
                      <span className="text-xs text-slate-400">{job.location} &middot; {job.workMode}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{job.company?.name || '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{job.jobType?.replace('-', ' ')}</td>
                    <td className="px-6 py-4">
                      <select
                        value={job.status}
                        onChange={(e) => handleStatusChange(job._id, e.target.value)}
                        className={`px-2 py-1 rounded-lg text-xs font-bold border-2 bg-white focus:outline-none ${STATUS_STYLE[job.status] || ''}`}
                      >
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{job.viewCount || 0}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(job.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/recruiter/applicants/${job._id}`}
                          className="px-2.5 py-1 text-xs font-semibold text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                          Applicants
                        </Link>
                        <button onClick={() => handleDuplicate(job._id)} title="Duplicate as draft"
                          className="px-2.5 py-1 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
                          Duplicate
                        </button>
                        <button onClick={() => handleDelete(job._id)}
                          className="px-2.5 py-1 text-xs font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyJobs;
