import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';

const Applicants = () => {
  const { jobId } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [jobTitle, setJobTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchApplicants();
    fetchJobDetails();
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      const res = await api.get(`/jobs/${jobId}`);
      setJobTitle(res.data.job.title);
    } catch { /* skip */ }
  };

  const fetchApplicants = async () => {
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setApplicants(res.data.applications);
    } catch (error) {
      console.error('Failed to fetch applicants');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (applicationId, status) => {
    try {
      await api.patch(`/applications/${applicationId}/status`, { status });
      setApplicants(prev =>
        prev.map(app => app._id === applicationId ? { ...app, status } : app)
      );
    } catch (error) {
      alert(error.response?.data?.error?.message || 'Failed to update status');
    }
  };

  const filtered = filterStatus
    ? applicants.filter(app => app.status === filterStatus)
    : applicants;

  if (loading) return <Loader />;

  return (
    <div className="applicants">
      <h2>Applicants for: {jobTitle}</h2>

      <div className="filter-bar">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="Applied">Applied</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Interview">Interview</option>
          <option value="Hired">Hired</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-state">No applicants found.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Applied</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(app => (
              <tr key={app._id}>
                <td>{app.candidate?.name}</td>
                <td>{app.candidate?.email}</td>
                <td>
                  <span className={`status-badge status-${app.status.toLowerCase()}`}>
                    {app.status}
                  </span>
                </td>
                <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                <td>
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Interview">Interview</option>
                    <option value="Hired">Hired</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Applicants;
