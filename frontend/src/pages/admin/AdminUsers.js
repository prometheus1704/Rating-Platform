import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import {
  Spinner, Alert, PageHeader, RoleBadge, Modal,
  SortableTh, EmptyState
} from '../../components/UI';

const ROLES = ['admin', 'user', 'store_owner'];
const EMPTY_FORM = { name: '', email: '', password: '', address: '', role: 'user' };

function validate(form) {
  const e = {};
  if (!form.name.trim()) e.name = 'Name is required.';
  else if (form.name.trim().length < 20) e.name = 'Name must be at least 20 characters.';
  else if (form.name.trim().length > 60) e.name = 'Name must be under 60 characters.';
  if (!form.email) e.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
  if (!form.password) e.password = 'Password is required.';
  else if (form.password.length < 8 || form.password.length > 16) e.password = 'Password must be 8–16 characters.';
  else if (!/[A-Z]/.test(form.password)) e.password = 'Must include one uppercase letter.';
  else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(form.password)) e.password = 'Must include one special character.';
  if (form.address && form.address.length > 400) e.address = 'Address max 400 characters.';
  if (!form.role) e.role = 'Role is required.';
  return e;
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { ...filters, sortBy, sortOrder };
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users);
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder((o) => o === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }

    setSaving(true);
    try {
      await api.post('/admin/users', form);
      setSuccess('User created successfully.');
      setShowModal(false);
      fetchUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        data.errors.forEach(({ field, message }) => { mapped[field] = message; });
        setFieldErrors(mapped);
      } else {
        setFieldErrors({ _general: data?.message || 'Failed to create user.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage all registered users and admins"
        action={
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ Add User
          </button>
        }
      />
      <div className="page-body">
        {success && <Alert type="success">{success}</Alert>}
        {error && <Alert type="error">{error}</Alert>}

        {/* Filters */}
        <div className="filter-bar">
          {[
            { name: 'name', placeholder: 'Filter by name' },
            { name: 'email', placeholder: 'Filter by email' },
            { name: 'address', placeholder: 'Filter by address' },
          ].map(({ name, placeholder }) => (
            <div className="form-group" key={name}>
              <label className="form-label" style={{ textTransform: 'capitalize' }}>{name}</label>
              <input
                type="text"
                name={name}
                className="form-control"
                placeholder={placeholder}
                value={filters[name]}
                onChange={handleFilterChange}
              />
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Role</label>
            <select name="role" className="form-control" value={filters.role} onChange={handleFilterChange}>
              <option value="">All roles</option>
              {ROLES.map((r) => <option key={r} value={r}>{r === 'store_owner' ? 'Store Owner' : r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
          <button className="btn btn-secondary" onClick={() => setFilters({ name: '', email: '', address: '', role: '' })}>
            Clear
          </button>
        </div>

        {/* Table */}
        {loading ? <Spinner /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <SortableTh field="name" label="Name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh field="email" label="Email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh field="address" label="Address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh field="role" label="Role" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan={5}><EmptyState icon="👥" message="No users found." /></td></tr>
                ) : users.map((u) => (
                  <tr key={u.id}>
                    <td><span style={{ fontWeight: 600 }}>{u.name}</span></td>
                    <td>{u.email}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {u.address || <span className="text-muted">—</span>}
                    </td>
                    <td><RoleBadge role={u.role} /></td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setShowDetail(u)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showModal && (
        <Modal
          title="Add New User"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Create User'}
              </button>
            </>
          }
        >
          {fieldErrors._general && <Alert type="error">{fieldErrors._general}</Alert>}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" name="name" className={`form-control ${fieldErrors.name ? 'error' : ''}`}
              placeholder="Min 20 characters" value={form.name} onChange={handleFormChange} />
            {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className={`form-control ${fieldErrors.email ? 'error' : ''}`}
              placeholder="user@example.com" value={form.email} onChange={handleFormChange} />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" className={`form-control ${fieldErrors.password ? 'error' : ''}`}
              placeholder="8–16 chars, uppercase + special char" value={form.password} onChange={handleFormChange} />
            {fieldErrors.password
              ? <span className="form-error">{fieldErrors.password}</span>
              : <span className="form-hint">8–16 characters, at least one uppercase and one special character</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Address <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
            <textarea name="address" className={`form-control ${fieldErrors.address ? 'error' : ''}`}
              rows={2} value={form.address} onChange={handleFormChange} style={{ resize: 'vertical' }} />
            {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select name="role" className={`form-control ${fieldErrors.role ? 'error' : ''}`}
              value={form.role} onChange={handleFormChange}>
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
              <option value="store_owner">Store Owner</option>
            </select>
            {fieldErrors.role && <span className="form-error">{fieldErrors.role}</span>}
          </div>
        </Modal>
      )}

      {/* User Detail Modal */}
      {showDetail && (
        <Modal title="User Details" onClose={() => setShowDetail(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              ['Name', showDetail.name],
              ['Email', showDetail.email],
              ['Address', showDetail.address || '—'],
              ['Role', <RoleBadge role={showDetail.role} />],
              ...(showDetail.role === 'store_owner' ? [
                ['Store', showDetail.store_name || '—'],
                ['Store Avg Rating', showDetail.store_avg_rating ? `${showDetail.store_avg_rating} ★` : 'No ratings yet'],
              ] : []),
              ['Member Since', new Date(showDetail.created_at).toLocaleDateString('en-IN', { dateStyle: 'long' })],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', borderBottom: '1px solid var(--gray-100)', paddingBottom: '10px' }}>
                <div style={{ width: '130px', fontSize: '.82rem', fontWeight: 600, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '.04em', paddingTop: '2px' }}>{label}</div>
                <div style={{ flex: 1, color: 'var(--gray-800)' }}>{value}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
