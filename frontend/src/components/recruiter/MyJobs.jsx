import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyJobs();
  }, []);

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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(prev => prev.filter(job => job._id !== id));
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to delete job');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="my-jobs">
      <div className="section-header">
        <h2>My Job Postings</h2>
        <Link to="/recruiter/create-job" className="btn btn-primary">Post New Job</Link>
      </div>

      {jobs.length === 0 ? (
        <p className="empty-state">No jobs posted yet.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Skills</th>
              <th>Posted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job._id}>
                <td>{job.title}</td>
                <td>{job.location}</td>
                <td>{job.skills?.join(', ')}</td>
                <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                <td>
                  <Link to={`/recruiter/applicants/${job._id}`} className="btn btn-small btn-secondary">
                    Applicants
                  </Link>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(job._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default MyJobs;
