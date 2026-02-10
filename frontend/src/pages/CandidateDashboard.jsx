import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import JobList from '../components/candidate/JobList';
import Loader from '../components/common/Loader';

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
    <div className="dashboard">
      <h1>Welcome, {user?.name}</h1>

      <div className="stats-grid">
        <div className="stat-card"><h3>{stats.total}</h3><p>Total Applications</p></div>
        <div className="stat-card"><h3>{stats.applied}</h3><p>Applied</p></div>
        <div className="stat-card"><h3>{stats.shortlisted}</h3><p>Shortlisted</p></div>
        <div className="stat-card"><h3>{stats.interview}</h3><p>Interview</p></div>
        <div className="stat-card"><h3>{stats.hired}</h3><p>Hired</p></div>
        <div className="stat-card"><h3>{stats.rejected}</h3><p>Rejected</p></div>
      </div>

      <section className="dashboard-section">
        <div className="section-header">
          <h2>Recent Applications</h2>
          <Link to="/candidate/applications" className="btn btn-secondary">View All</Link>
        </div>
        {recentApplications.length === 0 ? (
          <p className="empty-state">No applications yet. Start applying to jobs!</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Status</th>
                <th>Applied</th>
              </tr>
            </thead>
            <tbody>
              {recentApplications.map(app => (
                <tr key={app._id}>
                  <td>{app.job?.title}</td>
                  <td>{app.job?.recruiter?.name}</td>
                  <td><span className={`status-badge status-${app.status.toLowerCase()}`}>{app.status}</span></td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="dashboard-section">
        <h2>Browse Jobs</h2>
        <JobList limit={5} />
      </section>
    </div>
  );
};

export default CandidateDashboard;
