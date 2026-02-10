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

      // Fetch applicant counts for each job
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
    <div className="dashboard">
      <h1>Welcome, {user?.name}</h1>

      <div className="stats-grid">
        <div className="stat-card"><h3>{stats.totalJobs}</h3><p>Jobs Posted</p></div>
        <div className="stat-card"><h3>{stats.totalApplicants}</h3><p>Total Applicants</p></div>
      </div>

      <div className="section-header">
        <h2>My Job Postings</h2>
        <Link to="/recruiter/create-job" className="btn btn-primary">Post New Job</Link>
      </div>

      {jobs.length === 0 ? (
        <p className="empty-state">No jobs posted yet. Create your first job posting!</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Posted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map(job => (
              <tr key={job._id}>
                <td>{job.title}</td>
                <td>{job.location}</td>
                <td>{new Date(job.createdAt).toLocaleDateString()}</td>
                <td>
                  <Link to={`/recruiter/applicants/${job._id}`} className="btn btn-small">
                    View Applicants
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default RecruiterDashboard;
