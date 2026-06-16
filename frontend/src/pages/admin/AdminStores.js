import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import {
  Spinner, Alert, PageHeader, StarDisplay, Modal, SortableTh, EmptyState
} from '../../components/UI';

const EMPTY_FORM = { name: '', email: '', address: '', owner_id: '' };

function validate(form) {
  const e = {};
  if (!form.name.trim()) e.name = 'Store name is required.';
  else if (form.name.trim().length < 20) e.name = 'Store name must be at least 20 characters.';
  else if (form.name.trim().length > 60) e.name = 'Store name must be under 60 characters.';
  if (!form.email) e.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
  if (form.address && form.address.length > 400) e.address = 'Address max 400 characters.';
  return e;
}

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/admin/stores', { params: { ...filters, sortBy, sortOrder } });
      setStores(data.stores);
    } catch {
      setError('Failed to load stores.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  useEffect(() => {
    api.get('/admin/store-owners').then(({ data }) => setOwners(data.owners)).catch(() => {});
  }, []);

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
      await api.post('/admin/stores', form);
      setSuccess('Store created successfully.');
      setShowModal(false);
      fetchStores();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors) {
        const mapped = {};
        data.errors.forEach(({ field, message }) => { mapped[field] = message; });
        setFieldErrors(mapped);
      } else {
        setFieldErrors({ _general: data?.message || 'Failed to create store.' });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Stores"
        subtitle="Manage all registered stores on the platform"
        action={
          <button className="btn btn-primary" onClick={openAddModal}>
            ➕ Add Store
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
          <button className="btn btn-secondary" onClick={() => setFilters({ name: '', email: '', address: '' })}>
            Clear
          </button>
        </div>

        {/* Table */}
        {loading ? <Spinner /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <SortableTh field="name" label="Store Name" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh field="email" label="Email" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <SortableTh field="address" label="Address" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <th>Owner</th>
                  <SortableTh field="avg_rating" label="Rating" sortBy={sortBy} sortOrder={sortOrder} onSort={handleSort} />
                  <th>Reviews</th>
                </tr>
              </thead>
              <tbody>
                {stores.length === 0 ? (
                  <tr><td colSpan={6}><EmptyState icon="🏪" message="No stores found." /></td></tr>
                ) : stores.map((s) => (
                  <tr key={s.id}>
                    <td><span style={{ fontWeight: 600 }}>{s.name}</span></td>
                    <td>{s.email}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.address || <span className="text-muted">—</span>}
                    </td>
                    <td>
                      {s.owner_name
                        ? <span title={s.owner_email}>{s.owner_name}</span>
                        : <span className="text-muted">Unassigned</span>}
                    </td>
                    <td>
                      {s.avg_rating ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <StarDisplay rating={s.avg_rating} />
                          <span style={{ fontSize: '.82rem', color: 'var(--gray-600)' }}>{parseFloat(s.avg_rating).toFixed(1)}</span>
                        </span>
                      ) : <span className="text-muted text-sm">No ratings</span>}
                    </td>
                    <td>{s.rating_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Store Modal */}
      {showModal && (
        <Modal
          title="Add New Store"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Create Store'}
              </button>
            </>
          }
        >
          {fieldErrors._general && <Alert type="error">{fieldErrors._general}</Alert>}
          <div className="form-group">
            <label className="form-label">Store Name</label>
            <input type="text" name="name" className={`form-control ${fieldErrors.name ? 'error' : ''}`}
              placeholder="Min 20 characters" value={form.name} onChange={handleFormChange} />
            {fieldErrors.name
              ? <span className="form-error">{fieldErrors.name}</span>
              : <span className="form-hint">Between 20 and 60 characters</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" name="email" className={`form-control ${fieldErrors.email ? 'error' : ''}`}
              placeholder="store@example.com" value={form.email} onChange={handleFormChange} />
            {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Address <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
            <textarea name="address" className={`form-control ${fieldErrors.address ? 'error' : ''}`}
              rows={2} value={form.address} onChange={handleFormChange} style={{ resize: 'vertical' }} />
            {fieldErrors.address && <span className="form-error">{fieldErrors.address}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">Assign Owner <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(optional)</span></label>
            <select name="owner_id" className="form-control" value={form.owner_id} onChange={handleFormChange}>
              <option value="">— No owner assigned —</option>
              {owners.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)}
            </select>
            <span className="form-hint">Only users with the "Store Owner" role appear here.</span>
          </div>
        </Modal>
      )}
    </>
  );
}
