import { useState, useEffect } from 'react';
import api from '../../utils/api';
import JobCard from './JobCard';
import Loader from '../common/Loader';

const WORK_MODES = ['onsite', 'remote', 'hybrid'];
const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
const EXPERIENCE_LEVELS = ['entry', 'mid', 'senior', 'lead', 'executive'];

const selectClass = 'px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 text-slate-700 text-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all';

const JobList = ({ limit }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appliedJobs, setAppliedJobs] = useState([]);

  const [search, setSearch] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [jobType, setJobType] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => { fetchJobs(); }, [page, workMode, jobType, experienceLevel, sortBy]);
  useEffect(() => { fetchMyApplications(); }, []);

  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); fetchJobs(); }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', limit || 12);
      if (search) params.append('search', search);
      if (workMode) params.append('workMode', workMode);
      if (jobType) params.append('jobType', jobType);
      if (experienceLevel) params.append('experienceLevel', experienceLevel);
      if (sortBy === 'oldest') params.append('sort', 'oldest');
      if (sortBy === 'salary') params.append('sort', 'salary');
      const res = await api.get(`/jobs?${params.toString()}`);
      setJobs(res.data.jobs);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      console.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const res = await api.get('/applications/me');
      setAppliedJobs(res.data.applications.map(app => app.job?._id));
    } catch { /* User may not be logged in */ }
  };

  const handleApply = async (jobId) => {
    try {
      await api.post(`/applications/${jobId}`);
      setAppliedJobs(prev => [...prev, jobId]);
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to apply');
    }
  };

  const clearFilters = () => {
    setSearch(''); setWorkMode(''); setJobType(''); setExperienceLevel(''); setSortBy('newest'); setPage(1);
  };

  const hasFilters = search || workMode || jobType || experienceLevel || sortBy !== 'newest';

  return (
    <div className="space-y-5">
      {/* Search */}
      <div>
        <input
          type="text"
          placeholder="Search jobs by title, skills, or keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-3 border border-slate-200 rounded-2xl bg-white text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={workMode} onChange={(e) => { setWorkMode(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">All Work Modes</option>
          {WORK_MODES.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
        </select>

        <select value={jobType} onChange={(e) => { setJobType(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">All Job Types</option>
          {JOB_TYPES.map(t => <option key={t} value={t}>{t.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
        </select>

        <select value={experienceLevel} onChange={(e) => { setExperienceLevel(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">All Levels</option>
          {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
        </select>

        <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(1); }} className={selectClass}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="salary">Highest Salary</option>
        </select>

        {hasFilters && (
          <button onClick={clearFilters} className="px-3 py-2 text-sm font-semibold text-slate-600 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
            Clear Filters
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? <Loader /> : jobs.length === 0 ? (
        <p className="text-slate-500 text-center py-10">No jobs found. Try adjusting your filters.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {jobs.map(job => (
              <JobCard key={job._id} job={job} onApply={handleApply} hasApplied={appliedJobs.includes(job._id)} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                &larr; Prev
              </button>
              <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white rounded-xl border border-slate-200 shadow-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                Next &rarr;
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default JobList;
