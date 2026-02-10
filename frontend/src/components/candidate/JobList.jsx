import { useState, useEffect } from 'react';
import api from '../../utils/api';
import JobCard from './JobCard';
import Loader from '../common/Loader';

const JobList = ({ limit }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [appliedJobs, setAppliedJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
    fetchMyApplications();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs');
      setJobs(limit ? res.data.jobs.slice(0, limit) : res.data.jobs);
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
    } catch {
      // User may not be logged in
    }
  };

  const handleApply = async (jobId) => {
    try {
      await api.post(`/applications/${jobId}`);
      setAppliedJobs(prev => [...prev, jobId]);
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to apply');
    }
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(search.toLowerCase()) ||
    job.location.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loader />;

  return (
    <div className="job-list">
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search jobs by title or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filteredJobs.length === 0 ? (
        <p className="empty-state">No jobs found.</p>
      ) : (
        <div className="job-grid">
          {filteredJobs.map(job => (
            <JobCard
              key={job._id}
              job={job}
              onApply={handleApply}
              hasApplied={appliedJobs.includes(job._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default JobList;
