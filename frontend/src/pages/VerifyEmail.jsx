import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import Loader from '../components/common/Loader';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    verifyEmail();
  }, [token]);

  const verifyEmail = async () => {
    try {
      const res = await api.get(`/auth/verify-email/${token}`);
      setStatus('success');
      setMessage(res.data.message);
    } catch (error) {
      setStatus('error');
      setMessage(error.response?.data?.error?.message || 'Verification failed. The link may be invalid or expired.');
    }
  };

  if (status === 'verifying') {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <Loader />
          <p>Verifying your email...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ textAlign: 'center' }}>
        {status === 'success' ? (
          <>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>&#10003;</div>
            <h2>Email Verified!</h2>
            <p style={{ color: '#4b5563', marginBottom: '24px' }}>{message}</p>
            <Link to="/login" className="btn btn-primary">Go to Login</Link>
          </>
        ) : (
          <>
            <div style={{ fontSize: '48px', marginBottom: '16px', color: '#ef4444' }}>&#10007;</div>
            <h2>Verification Failed</h2>
            <p style={{ color: '#4b5563', marginBottom: '24px' }}>{message}</p>
            <Link to="/login" className="btn btn-secondary">Go to Login</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
