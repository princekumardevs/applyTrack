import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';

const MyCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies/mine');
      setCompanies(res.data.companies);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;

    try {
      await api.delete(`/companies/${id}`);
      setCompanies(prev => prev.filter(c => c._id !== id));
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to delete company');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="dashboard">
      <div className="section-header">
        <h1>My Companies</h1>
        <Link to="/recruiter/create-company" className="btn btn-primary">+ Add Company</Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {companies.length === 0 ? (
        <div className="empty-state">
          <p>You haven't created any companies yet.</p>
          <Link to="/recruiter/create-company" className="btn btn-primary">Create Your First Company</Link>
        </div>
      ) : (
        <div className="company-list">
          {companies.map(company => (
            <div key={company._id} className="company-card">
              <div className="company-card-header">
                {company.logo ? (
                  <img src={company.logo} alt={company.name} className="company-logo" />
                ) : (
                  <div className="company-logo-placeholder">
                    {company.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="company-info">
                  <h3>{company.name}</h3>
                  {company.industry && <span className="badge">{company.industry}</span>}
                  {company.headquarters && <p className="company-location">{company.headquarters}</p>}
                </div>
              </div>
              {company.description && (
                <p className="company-description">{company.description.substring(0, 150)}{company.description.length > 150 ? '...' : ''}</p>
              )}
              <div className="company-meta">
                {company.size && <span>{company.size} employees</span>}
                {company.jobCount > 0 && <span>{company.jobCount} jobs</span>}
              </div>
              <div className="company-actions">
                <Link to={`/recruiter/edit-company/${company._id}`} className="btn btn-secondary btn-sm">Edit</Link>
                <button onClick={() => handleDelete(company._id, company.name)} className="btn btn-danger btn-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCompanies;
