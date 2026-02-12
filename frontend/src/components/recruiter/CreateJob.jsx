import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const WORK_MODES = ['onsite', 'remote', 'hybrid'];
const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'freelance'];
const EXPERIENCE_LEVELS = ['entry', 'mid', 'senior', 'lead', 'executive'];
const SALARY_PERIODS = ['hourly', 'monthly', 'yearly'];

const inputClass = 'w-full px-4 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all';
const selectClass = inputClass;
const labelClass = 'block text-sm font-semibold text-slate-700 mb-1.5';

const CreateJob = () => {
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    title: '', description: '', location: '', skills: '', company: '',
    workMode: 'onsite', jobType: 'full-time', experienceLevel: 'mid',
    salaryMin: '', salaryMax: '', salaryCurrency: 'USD', salaryPeriod: 'yearly',
    niceToHave: '', benefits: '', applicationDeadline: '', status: 'active',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/companies/mine').then(res => setCompanies(res.data.companies)).catch(() => {});
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!formData.title || !formData.description || !formData.location) return setError('Please fill in all required fields');

    setLoading(true);
    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
        niceToHave: formData.niceToHave.split(',').map(s => s.trim()).filter(Boolean),
        benefits: formData.benefits.split(',').map(s => s.trim()).filter(Boolean),
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : undefined,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : undefined,
        applicationDeadline: formData.applicationDeadline || undefined,
        company: formData.company || undefined,
      };
      await api.post('/jobs', payload);
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Post a New Job</h2>

        {error && (
          <div className="bg-red-50 text-red-600 border border-red-200 rounded-xl px-4 py-3 text-sm font-medium mb-5">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label htmlFor="title" className={labelClass}>Job Title *</label>
            <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Frontend Developer" className={inputClass} />
          </div>

          {/* Company */}
          {companies.length > 0 && (
            <div>
              <label htmlFor="company" className={labelClass}>Company</label>
              <select id="company" name="company" value={formData.company} onChange={handleChange} className={selectClass}>
                <option value="">— No company —</option>
                {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          )}

          {/* Description */}
          <div>
            <label htmlFor="description" className={labelClass}>Description *</label>
            <textarea id="description" name="description" rows="5" value={formData.description} onChange={handleChange} placeholder="Job description..." className={inputClass + ' resize-y'} />
          </div>

          {/* Location & Work Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="location" className={labelClass}>Location *</label>
              <input type="text" id="location" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. New York, Remote" className={inputClass} />
            </div>
            <div>
              <label htmlFor="workMode" className={labelClass}>Work Mode</label>
              <select id="workMode" name="workMode" value={formData.workMode} onChange={handleChange} className={selectClass}>
                {WORK_MODES.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
              </select>
            </div>
          </div>

          {/* Job Type & Experience */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="jobType" className={labelClass}>Job Type</label>
              <select id="jobType" name="jobType" value={formData.jobType} onChange={handleChange} className={selectClass}>
                {JOB_TYPES.map(t => <option key={t} value={t}>{t.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="experienceLevel" className={labelClass}>Experience Level</label>
              <select id="experienceLevel" name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} className={selectClass}>
                {EXPERIENCE_LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
          </div>

          {/* Salary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="salaryMin" className={labelClass}>Salary Min</label>
              <input type="number" id="salaryMin" name="salaryMin" value={formData.salaryMin} onChange={handleChange} placeholder="e.g. 50000" className={inputClass} />
            </div>
            <div>
              <label htmlFor="salaryMax" className={labelClass}>Salary Max</label>
              <input type="number" id="salaryMax" name="salaryMax" value={formData.salaryMax} onChange={handleChange} placeholder="e.g. 80000" className={inputClass} />
            </div>
            <div>
              <label htmlFor="salaryPeriod" className={labelClass}>Period</label>
              <select id="salaryPeriod" name="salaryPeriod" value={formData.salaryPeriod} onChange={handleChange} className={selectClass}>
                {SALARY_PERIODS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>

          {/* Skills */}
          <div>
            <label htmlFor="skills" className={labelClass}>Required Skills (comma-separated)</label>
            <input type="text" id="skills" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. React, Node.js, MongoDB" className={inputClass} />
          </div>
          <div>
            <label htmlFor="niceToHave" className={labelClass}>Nice-to-Have Skills (comma-separated)</label>
            <input type="text" id="niceToHave" name="niceToHave" value={formData.niceToHave} onChange={handleChange} placeholder="e.g. GraphQL, Docker, TypeScript" className={inputClass} />
          </div>

          {/* Benefits */}
          <div>
            <label htmlFor="benefits" className={labelClass}>Benefits (comma-separated)</label>
            <input type="text" id="benefits" name="benefits" value={formData.benefits} onChange={handleChange} placeholder="e.g. Health Insurance, Remote Work, Stock Options" className={inputClass} />
          </div>

          {/* Deadline */}
          <div>
            <label htmlFor="applicationDeadline" className={labelClass}>Application Deadline</label>
            <input type="date" id="applicationDeadline" name="applicationDeadline" value={formData.applicationDeadline} onChange={handleChange} className={inputClass} />
          </div>

          {/* Status */}
          <div>
            <label htmlFor="status" className={labelClass}>Post As</label>
            <select id="status" name="status" value={formData.status} onChange={handleChange} className={selectClass}>
              <option value="active">Active (visible to candidates)</option>
              <option value="draft">Draft (save for later)</option>
            </select>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40 hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'Posting...' : formData.status === 'draft' ? 'Save Draft' : 'Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateJob;
