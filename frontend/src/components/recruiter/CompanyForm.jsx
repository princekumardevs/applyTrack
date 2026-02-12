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

const CompanyForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    website: '',
    description: '',
    industry: '',
    size: '',
    founded: '',
    headquarters: '',
    locations: '',
    culture: '',
    benefits: '',
    techStack: '',
  });

  useEffect(() => {
    if (isEditing) {
      loadCompany();
    }
  }, [id]);

  const loadCompany = async () => {
    try {
      // Fetch by ID (use the companies/:slug route but we need by ID for editing)
      const res = await api.get(`/companies/mine`);
      const company = res.data.companies.find(c => c._id === id);
      if (!company) throw new Error('Company not found');

      setFormData({
        name: company.name || '',
        website: company.website || '',
        description: company.description || '',
        industry: company.industry || '',
        size: company.size || '',
        founded: company.founded || '',
        headquarters: company.headquarters || '',
        locations: (company.locations || []).join(', '),
        culture: company.culture || '',
        benefits: (company.benefits || []).join(', '),
        techStack: (company.techStack || []).join(', '),
      });
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to load company');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      return setError('Company name is required');
    }

    setSubmitting(true);
    try {
      // Convert comma-separated strings to arrays
      const payload = {
        ...formData,
        founded: formData.founded ? Number(formData.founded) : undefined,
        locations: formData.locations ? formData.locations.split(',').map(s => s.trim()).filter(Boolean) : [],
        benefits: formData.benefits ? formData.benefits.split(',').map(s => s.trim()).filter(Boolean) : [],
        techStack: formData.techStack ? formData.techStack.split(',').map(s => s.trim()).filter(Boolean) : [],
      };

      if (isEditing) {
        await api.put(`/companies/${id}`, payload);
      } else {
        await api.post('/companies', payload);
      }

      navigate('/recruiter/companies');
    } catch (err) {
      setError(err.response?.data?.error?.message || `Failed to ${isEditing ? 'update' : 'create'} company`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="form-container">
      <h2>{isEditing ? 'Edit Company' : 'Create Company'}</h2>
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Company Name *</label>
          <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Acme Corp" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="industry">Industry</label>
            <select id="industry" name="industry" value={formData.industry} onChange={handleChange}>
              <option value="">Select industry</option>
              {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="size">Company Size</label>
            <select id="size" name="size" value={formData.size} onChange={handleChange}>
              <option value="">Select size</option>
              {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="website">Website</label>
          <input type="url" id="website" name="website" value={formData.website} onChange={handleChange} placeholder="https://example.com" />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" value={formData.description} onChange={handleChange} placeholder="Tell candidates about your company..." rows="4" />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="headquarters">Headquarters</label>
            <input type="text" id="headquarters" name="headquarters" value={formData.headquarters} onChange={handleChange} placeholder="e.g. San Francisco, CA" />
          </div>
          <div className="form-group">
            <label htmlFor="founded">Founded Year</label>
            <input type="number" id="founded" name="founded" value={formData.founded} onChange={handleChange} placeholder="e.g. 2020" min="1800" max={new Date().getFullYear()} />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="locations">Office Locations</label>
          <input type="text" id="locations" name="locations" value={formData.locations} onChange={handleChange} placeholder="Comma-separated: New York, London, Remote" />
        </div>

        <div className="form-group">
          <label htmlFor="culture">Culture</label>
          <textarea id="culture" name="culture" value={formData.culture} onChange={handleChange} placeholder="Describe your company culture..." rows="3" />
        </div>

        <div className="form-group">
          <label htmlFor="benefits">Benefits</label>
          <input type="text" id="benefits" name="benefits" value={formData.benefits} onChange={handleChange} placeholder="Comma-separated: Health insurance, 401k, Remote work" />
        </div>

        <div className="form-group">
          <label htmlFor="techStack">Tech Stack</label>
          <input type="text" id="techStack" name="techStack" value={formData.techStack} onChange={handleChange} placeholder="Comma-separated: React, Node.js, PostgreSQL" />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : isEditing ? 'Update Company' : 'Create Company'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/recruiter/companies')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyForm;
