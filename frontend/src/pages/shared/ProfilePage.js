import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Alert, PageHeader, RoleBadge } from '../../components/UI';

function validate(form) {
  const e = {};
  if (!form.currentPassword) e.currentPassword = 'Current password is required.';
  if (!form.newPassword) e.newPassword = 'New password is required.';
  else if (form.newPassword.length < 8 || form.newPassword.length > 16)
    e.newPassword = 'New password must be 8–16 characters.';
  else if (!/[A-Z]/.test(form.newPassword))
    e.newPassword = 'Must include at least one uppercase letter.';
  else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.newPassword))
    e.newPassword = 'Must include at least one special character.';
  if (form.newPassword && form.newPassword === form.currentPassword)
    e.newPassword = 'New password must differ from current password.';
  if (!form.confirmPassword) e.confirmPassword = 'Please confirm your new password.';
  else if (form.newPassword !== form.confirmPassword)
    e.confirmPassword = 'Passwords do not match.';
  return e;
}

export default function ProfilePage() {
  const { user } = useAuth();

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setLoading(true);
    try {
      await api.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setSuccess('Password updated successfully.');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setFieldErrors({});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = {
    admin: 'System Administrator',
    user: 'Normal User',
    store_owner: 'Store Owner',
  };

  return (
    <>
      <PageHeader title="My Profile" subtitle="View your account details and update your password" />
      <div className="page-body">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', maxWidth: '860px' }}>

          {/* Account Info */}
          <div className="card">
            <div className="card-title">Account Information</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '6px' }}>
                <div style={{
                  width: '54px', height: '54px', borderRadius: '50%',
                  background: 'var(--brand)', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.4rem', fontWeight: 700, flexShrink: 0,
                }}>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--gray-900)' }}>{user?.name}</div>
                  <div style={{ fontSize: '.83rem', color: 'var(--gray-500)' }}>{user?.email}</div>
                </div>
              </div>

              {[
                ['Role', <RoleBadge role={user?.role} />],
                ['Account Type', roleLabel[user?.role] || user?.role],
                ['Email', user?.email],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <div style={{ fontSize: '.75rem', fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.05em' }}>{label}</div>
                  <div style={{ fontSize: '.9rem', color: 'var(--gray-800)' }}>{value}</div>
                </div>
              ))}

              <div style={{ background: 'var(--gray-50)', borderRadius: '6px', padding: '12px', fontSize: '.82rem', color: 'var(--gray-500)', marginTop: '4px' }}>
                To update your name, email, or address, please contact the system administrator.
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="card">
            <div className="card-title">Change Password</div>
            {success && <Alert type="success">{success}</Alert>}
            {error && <Alert type="error">{error}</Alert>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="currentPassword">Current Password</label>
                <input
                  id="currentPassword"
                  type="password"
                  name="currentPassword"
                  className={`form-control ${fieldErrors.currentPassword ? 'error' : ''}`}
                  placeholder="Enter your current password"
                  value={form.currentPassword}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
                {fieldErrors.currentPassword && <span className="form-error">{fieldErrors.currentPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  name="newPassword"
                  className={`form-control ${fieldErrors.newPassword ? 'error' : ''}`}
                  placeholder="8–16 chars, uppercase + special char"
                  value={form.newPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                {fieldErrors.newPassword
                  ? <span className="form-error">{fieldErrors.newPassword}</span>
                  : <span className="form-hint">8–16 characters, at least one uppercase letter and one special character</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  name="confirmPassword"
                  className={`form-control ${fieldErrors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter your new password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                {fieldErrors.confirmPassword && <span className="form-error">{fieldErrors.confirmPassword}</span>}
              </div>

              {/* Password strength indicator */}
              {form.newPassword && (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '.75rem', color: 'var(--gray-500)', marginBottom: '6px', fontWeight: 600 }}>Password Strength</div>
                  {(() => {
                    const p = form.newPassword;
                    let strength = 0;
                    if (p.length >= 8) strength++;
                    if (/[A-Z]/.test(p)) strength++;
                    if (/[0-9]/.test(p)) strength++;
                    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p)) strength++;
                    const colors = ['var(--danger)', 'var(--warning)', '#84cc16', 'var(--success)'];
                    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
                    return (
                      <div>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                          {[0, 1, 2, 3].map((i) => (
                            <div key={i} style={{
                              flex: 1, height: '4px', borderRadius: '2px',
                              background: i < strength ? colors[strength - 1] : 'var(--gray-200)',
                              transition: 'background .3s',
                            }} />
                          ))}
                        </div>
                        <div style={{ fontSize: '.75rem', color: colors[strength - 1] || 'var(--gray-400)' }}>
                          {strength > 0 ? labels[strength - 1] : ''}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                {loading ? 'Updating…' : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
