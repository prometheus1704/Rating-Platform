import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/UI';

const INITIAL = { name: '', email: '', password: '', address: '' };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Name is required.';
  else if (form.name.trim().length < 20) errors.name = 'Name must be at least 20 characters.';
  else if (form.name.trim().length > 60) errors.name = 'Name must be under 60 characters.';

  if (!form.email) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid email address.';

  if (!form.password) errors.password = 'Password is required.';
  else if (form.password.length < 8 || form.password.length > 16) errors.password = 'Password must be 8–16 characters.';
  else if (!/[A-Z]/.test(form.password)) errors.password = 'Password must include at least one uppercase letter.';
  else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) errors.password = 'Password must include at least one special character.';

  if (form.address && form.address.length > 400) errors.address = 'Address must be under 400 characters.';

  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/stores');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        data.errors.forEach(({ field, message }) => { mapped[field] = message; });
        setFieldErrors(mapped);
      } else {
        setServerError(data?.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <div className="auth-logo">
          <h1>Rate<span>Store</span></h1>
          <p>Store Rating Platform</p>
        </div>

        <h2 className="auth-title">Create your account</h2>

        {serverError && <Alert type="error">{serverError}</Alert>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name</label>
            <input
              id="name"
              type="text"
              name="name"
              className={`form-control ${fieldErrors.name ? 'error' : ''}`}
              placeholder="Your full name (min 20 characters)"
              value={form.name}
              onChange={handleChange}
            />
            {fieldErrors.name
              ? <span className="form-error">{fieldErrors.name}</span>
              : <span className="form-hint">Between 20 and 60 characters</span>
            }
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              name="email"
              className={`form-control ${fieldErrors.email ? 'error' : ''}`}
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
            />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              className={`form-control ${fieldErrors.password ? 'error' : ''}`}
              placeholder="8–16 chars, one uppercase, one special char"
              value={form.password}
              onChange={handleChange}
            />
            {fieldErrors.password
              ? <span className="form-error">{fieldErrors.password}</span>
              : <span className="form-hint">8–16 characters, at least one uppercase letter and one special character</span>
            }
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="address">Address <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
            <textarea
              id="address"
              name="address"
              className={`form-control ${fieldErrors.address ? 'error' : ''}`}
              placeholder="Your street address"
              rows={2}
              value={form.address}
              onChange={handleChange}
              style={{ resize: 'vertical' }}
            />
            {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
