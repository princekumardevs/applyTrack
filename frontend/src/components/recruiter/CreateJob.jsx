import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';

const CreateJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    skills: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.description || !formData.location) {
      return setError('Please fill in all required fields');
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(',').map(s => s.trim()).filter(Boolean)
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
    <div className="form-container">
      <h2>Post a New Job</h2>
      {error && <div className="error-message">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Job Title *</label>
          <input type="text" id="title" name="title"
            value={formData.title} onChange={handleChange}
            placeholder="e.g. Frontend Developer"
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea id="description" name="description" rows="5"
            value={formData.description} onChange={handleChange}
            placeholder="Job description..."
          />
        </div>
        <div className="form-group">
          <label htmlFor="location">Location *</label>
          <input type="text" id="location" name="location"
            value={formData.location} onChange={handleChange}
            placeholder="e.g. New York, Remote"
          />
        </div>
        <div className="form-group">
          <label htmlFor="skills">Skills (comma-separated)</label>
          <input type="text" id="skills" name="skills"
            value={formData.skills} onChange={handleChange}
            placeholder="e.g. React, Node.js, MongoDB"
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Posting...' : 'Post Job'}
        </button>
      </form>
    </div>
  );
};

export default CreateJob;
