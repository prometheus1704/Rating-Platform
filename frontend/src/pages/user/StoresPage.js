import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { Spinner, Alert, PageHeader, StarDisplay, StarPicker, Modal, EmptyState } from '../../components/UI';

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [ratingModal, setRatingModal] = useState(null); // { store, currentRating }
  const [pickedRating, setPickedRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/stores', { params: { ...filters, sortBy, sortOrder } });
      setStores(data.stores);
    } catch {
      setError('Failed to load stores. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, sortOrder]);

  useEffect(() => { fetchStores(); }, [fetchStores]);

  const openRatingModal = (store) => {
    setRatingModal(store);
    setPickedRating(store.user_rating || 0);
  };

  const handleSubmitRating = async () => {
    if (!pickedRating) return;
    setSubmitting(true);
    try {
      await api.post(`/stores/${ratingModal.id}/ratings`, { rating: pickedRating });
      const verb = ratingModal.user_rating ? 'updated' : 'submitted';
      setSuccess(`Rating ${verb} successfully!`);
      setRatingModal(null);
      fetchStores();
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to submit rating. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder((o) => o === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const SortBtn = ({ field, label }) => (
    <button
      onClick={() => handleSort(field)}
      style={{
        background: sortBy === field ? 'var(--brand)' : 'var(--gray-100)',
        color: sortBy === field ? '#fff' : 'var(--gray-600)',
        border: 'none',
        borderRadius: '5px',
        padding: '5px 12px',
        fontSize: '.78rem',
        fontWeight: 600,
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
      }}
    >
      {label} {sortBy === field ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
    </button>
  );

  return (
    <>
      <PageHeader
        title="Browse Stores"
        subtitle={`${stores.length} store${stores.length !== 1 ? 's' : ''} available`}
      />
      <div className="page-body">
        {success && <Alert type="success">{success}</Alert>}
        {error && <Alert type="error">{error}</Alert>}

        {/* Filters & Sort */}
        <div className="filter-bar">
          <div className="form-group">
            <label className="form-label">Search by Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="Store name…"
              value={filters.name}
              onChange={handleFilterChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Search by Address</label>
            <input
              type="text"
              name="address"
              className="form-control"
              placeholder="City, street…"
              value={filters.address}
              onChange={handleFilterChange}
            />
          </div>
          <button className="btn btn-secondary" onClick={() => setFilters({ name: '', address: '' })}>
            Clear
          </button>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: '6px' }}>
            <span style={{ fontSize: '.8rem', color: 'var(--gray-500)', paddingBottom: '2px' }}>Sort:</span>
            <SortBtn field="name" label="Name" />
            <SortBtn field="avg_rating" label="Rating" />
          </div>
        </div>

        {/* Store Cards */}
        {loading ? <Spinner /> : stores.length === 0 ? (
          <EmptyState icon="🏪" message="No stores found. Try adjusting your search." />
        ) : (
          <div className="stores-grid">
            {stores.map((store) => (
              <div key={store.id} className="store-card">
                <div className="store-card-name">{store.name}</div>
                <div className="store-card-address">
                  📍 {store.address || <span style={{ color: 'var(--gray-400)' }}>Address not listed</span>}
                </div>

                <div style={{ display: 'flex', gap: '20px', marginBottom: '14px' }}>
                  <div className="store-card-rating">
                    <div className="store-card-label">Overall Rating</div>
                    {store.avg_rating ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <StarDisplay rating={store.avg_rating} />
                        <span style={{ fontSize: '.88rem', color: 'var(--gray-700)', fontWeight: 600 }}>
                          {parseFloat(store.avg_rating).toFixed(1)}
                        </span>
                        <span style={{ fontSize: '.75rem', color: 'var(--gray-400)' }}>
                          ({store.rating_count})
                        </span>
                      </div>
                    ) : (
                      <div className="store-card-value" style={{ color: 'var(--gray-400)' }}>No ratings yet</div>
                    )}
                  </div>

                  <div className="store-card-rating">
                    <div className="store-card-label">Your Rating</div>
                    {store.user_rating ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <StarDisplay rating={store.user_rating} />
                        <span style={{ fontSize: '.88rem', fontWeight: 600, color: 'var(--gray-700)' }}>
                          {store.user_rating}
                        </span>
                      </div>
                    ) : (
                      <div className="store-card-value" style={{ color: 'var(--gray-400)' }}>Not rated</div>
                    )}
                  </div>
                </div>

                <button
                  className={`btn ${store.user_rating ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                  onClick={() => openRatingModal(store)}
                  style={{ width: '100%' }}
                >
                  {store.user_rating ? '✏️ Update Your Rating' : '⭐ Rate This Store'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {ratingModal && (
        <Modal
          title={ratingModal.user_rating ? 'Update Your Rating' : 'Rate This Store'}
          onClose={() => setRatingModal(null)}
          footer={
            <>
              <button className="btn btn-secondary" onClick={() => setRatingModal(null)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={handleSubmitRating}
                disabled={!pickedRating || submitting}
              >
                {submitting ? 'Submitting…' : ratingModal.user_rating ? 'Update Rating' : 'Submit Rating'}
              </button>
            </>
          }
        >
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: '4px' }}>{ratingModal.name}</div>
            <div style={{ fontSize: '.84rem', color: 'var(--gray-500)', marginBottom: '24px' }}>
              📍 {ratingModal.address || 'Address not listed'}
            </div>
            <div style={{ marginBottom: '10px', fontSize: '.88rem', color: 'var(--gray-600)' }}>
              Tap a star to select your rating
            </div>
            <div style={{ fontSize: '2.2rem', marginBottom: '8px' }}>
              <StarPicker value={pickedRating} onChange={setPickedRating} />
            </div>
            {pickedRating > 0 && (
              <div style={{ fontSize: '.9rem', color: 'var(--gray-700)', fontWeight: 600 }}>
                {['', '⭐ Poor', '⭐⭐ Fair', '⭐⭐⭐ Good', '⭐⭐⭐⭐ Very Good', '⭐⭐⭐⭐⭐ Excellent'][pickedRating]}
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
