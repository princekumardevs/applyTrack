import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import Loader from '../common/Loader';

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'Retail',
  'Manufacturing', 'Media', 'Consulting', 'Government', 'Non-Profit',
  'Real Estate', 'Transportation', 'Energy', 'Telecommunications',
  'Hospitality', 'Legal', 'Agriculture', 'Other',
];

const SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1001-5000', '5000+'];

const inputClass = 'w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all';
const labelClass = 'block text-sm font-semibold text-slate-700 mb-1.5';

const CompanyForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '', website: '', description: '', industry: '', size: '',
    founded: '', headquarters: '', locations: '', culture: '', benefits: '', techStack: '',
  });

  useEffect(() => { if (isEditing) loadCompany(); }, [id]);

  const loadCompany = async () => {
    try {
      const res = await api.get(`/companies/mine`);
      const company = res.data.companies.find(c => c._id === id);
      if (!company) throw new Error('Company not found');
      setFormData({
        name: company.name || '', website: company.website || '', description: company.description || '',
        industry: company.industry || '', size: company.size || '', founded: company.founded || '',
        headquarters: company.headquarters || '', locations: (company.locations || []).join(', '),
        culture: company.culture || '', benefits: (company.benefits || []).join(', '), techStack: (company.techStack || []).join(', '),
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load company');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.name.trim()) return setError('Company name is required');

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        founded: formData.founded ? Number(formData.founded) : undefined,
        locations: formData.locations ? formData.locations.split(',').map(s => s.trim()).filter(Boolean) : [],
        benefits: formData.benefits ? formData.benefits.split(',').map(s => s.trim()).filter(Boolean) : [],
        techStack: formData.techStack ? formData.techStack.split(',').map(s => s.trim()).filter(Boolean) : [],
      };
      if (isEditing) await api.put(`/companies/${id}`, payload);
      else await api.post('/companies', payload);
      navigate('/recruiter/companies');
    } catch (err) {
      setError(err.response?.data?.error?.message || `Failed to ${isEditing ? 'update' : 'create'} company`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">{isEditing ? 'Edit Company' : 'Create Company'}</h2>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl px-4 py-3 text-sm font-medium mb-5">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label htmlFor="name" className={labelClass}>Company Name *</label>
            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Acme Corp" className={inputClass} />
          </div>

          {/* Industry & Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="industry" className={labelClass}>Industry</label>
              <select id="industry" name="industry" value={formData.industry} onChange={handleChange} className={inputClass}>
                <option value="">Select industry</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="size" className={labelClass}>Company Size</label>
              <select id="size" name="size" value={formData.size} onChange={handleChange} className={inputClass}>
                <option value="">Select size</option>
                {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Website */}
          <div>
            <label htmlFor="website" className={labelClass}>Website</label>
            <input type="url" id="website" name="website" value={formData.website} onChange={handleChange} placeholder="https://example.com" className={inputClass} />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className={labelClass}>Description</label>
            <textarea id="description" name="description" value={formData.description} onChange={handleChange} placeholder="Tell candidates about your company..." rows="4" className={inputClass + ' resize-y'} />
          </div>

          {/* Headquarters & Founded */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="headquarters" className={labelClass}>Headquarters</label>
              <input type="text" id="headquarters" name="headquarters" value={formData.headquarters} onChange={handleChange} placeholder="e.g. San Francisco, CA" className={inputClass} />
            </div>
            <div>
              <label htmlFor="founded" className={labelClass}>Founded Year</label>
              <input type="number" id="founded" name="founded" value={formData.founded} onChange={handleChange} placeholder="e.g. 2020" min="1800" max={new Date().getFullYear()} className={inputClass} />
            </div>
          </div>

          {/* Locations */}
          <div>
            <label htmlFor="locations" className={labelClass}>Office Locations</label>
            <input type="text" id="locations" name="locations" value={formData.locations} onChange={handleChange} placeholder="Comma-separated: New York, London, Remote" className={inputClass} />
          </div>

          {/* Culture */}
          <div>
            <label htmlFor="culture" className={labelClass}>Culture</label>
            <textarea id="culture" name="culture" value={formData.culture} onChange={handleChange} placeholder="Describe your company culture..." rows="3" className={inputClass + ' resize-y'} />
          </div>

          {/* Benefits */}
          <div>
            <label htmlFor="benefits" className={labelClass}>Benefits</label>
            <input type="text" id="benefits" name="benefits" value={formData.benefits} onChange={handleChange} placeholder="Comma-separated: Health insurance, 401k, Remote work" className={inputClass} />
          </div>

          {/* Tech Stack */}
          <div>
            <label htmlFor="techStack" className={labelClass}>Tech Stack</label>
            <input type="text" id="techStack" name="techStack" value={formData.techStack} onChange={handleChange} placeholder="Comma-separated: React, Node.js, PostgreSQL" className={inputClass} />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting}
              className="flex-1 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'Saving...' : isEditing ? 'Update Company' : 'Create Company'}
            </button>
            <button type="button" onClick={() => navigate('/recruiter/companies')}
              className="px-6 py-3 text-slate-700 font-semibold bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CompanyForm;
