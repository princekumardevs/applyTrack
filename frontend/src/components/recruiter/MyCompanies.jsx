import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';

const MyCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchCompanies(); }, []);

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Companies</h1>
        <Link to="/recruiter/create-company"
          className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-md shadow-primary-500/25 hover:-translate-y-0.5 transition-all">
          + Add Company
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl px-4 py-3 text-sm font-medium">{error}</div>
      )}

      {companies.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-500 mb-4">You haven't created any companies yet.</p>
          <Link to="/recruiter/create-company"
            className="inline-block px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:-translate-y-0.5 transition-all">
            Create Your First Company
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {companies.map(company => (
            <div key={company._id} className="bg-white rounded-2xl shadow-md shadow-slate-200/50 border border-slate-100 p-6 hover:shadow-lg transition-shadow flex flex-col">
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                {company.logo ? (
                  <img src={company.logo} alt={company.name} className="w-12 h-12 rounded-xl object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 text-white flex items-center justify-center text-lg font-bold shrink-0">
                    {company.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-slate-900 truncate">{company.name}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {company.industry && (
                      <span className="px-2 py-0.5 bg-primary-50 text-primary-700 text-xs font-semibold rounded-lg">{company.industry}</span>
                    )}
                    {company.headquarters && (
                      <span className="text-xs text-slate-400">{company.headquarters}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              {company.description && (
                <p className="text-sm text-slate-600 leading-relaxed mb-4 flex-1">
                  {company.description.substring(0, 150)}{company.description.length > 150 ? '...' : ''}
                </p>
              )}

              {/* Meta */}
              <div className="flex flex-wrap gap-3 text-xs text-slate-400 mb-4">
                {company.size && <span>{company.size} employees</span>}
                {company.jobCount > 0 && <span>{company.jobCount} jobs</span>}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-slate-100 mt-auto">
                <Link to={`/recruiter/edit-company/${company._id}`}
                  className="flex-1 text-center px-3 py-2 text-sm font-semibold text-primary-600 bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors">
                  Edit
                </Link>
                <button onClick={() => handleDelete(company._id, company.name)}
                  className="flex-1 px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCompanies;
