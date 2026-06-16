import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const goHome = () => {
    if (!user) navigate('/login');
    else if (user.role === 'admin') navigate('/admin/dashboard');
    else if (user.role === 'store_owner') navigate('/owner/dashboard');
    else navigate('/stores');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--gray-50)',
      flexDirection: 'column', gap: '16px', padding: '24px', textAlign: 'center',
    }}>
      <div style={{ fontSize: '5rem', lineHeight: 1 }}>🔍</div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--gray-900)' }}>Page Not Found</h1>
      <p style={{ color: 'var(--gray-500)', maxWidth: '360px', lineHeight: 1.6 }}>
        The page you're looking for doesn't exist or you may not have permission to access it.
      </p>
      <button className="btn btn-primary" onClick={goHome} style={{ marginTop: '8px' }}>
        ← Go to Home
      </button>
    </div>
  );
}
