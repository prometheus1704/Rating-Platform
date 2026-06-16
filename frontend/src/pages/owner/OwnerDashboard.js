import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Spinner, Alert, PageHeader, StarDisplay, EmptyState } from '../../components/UI';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('updated_at');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    api.get('/owner/dashboard')
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (field) => {
    if (sortBy === field) setSortOrder((o) => o === 'asc' ? 'desc' : 'asc');
    else { setSortBy(field); setSortOrder('asc'); }
  };

  const sortedRaters = data?.raters ? [...data.raters].sort((a, b) => {
    const dir = sortOrder === 'asc' ? 1 : -1;
    if (sortBy === 'rating') return (a.rating - b.rating) * dir;
    if (sortBy === 'updated_at') return (new Date(a.updated_at) - new Date(b.updated_at)) * dir;
    const va = (a[sortBy] || '').toLowerCase();
    const vb = (b[sortBy] || '').toLowerCase();
    return va < vb ? -dir : va > vb ? dir : 0;
  }) : [];

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <span style={{ color: 'var(--gray-300)', fontSize: '.7rem' }}>⇅</span>;
    return <span style={{ color: 'var(--brand)', fontSize: '.75rem' }}>{sortOrder === 'asc' ? '↑' : '↓'}</span>;
  };

  if (loading) return <><PageHeader title="My Store Dashboard" /><div className="page-body"><Spinner /></div></>;

  return (
    <>
      <PageHeader
        title="My Store Dashboard"
        subtitle={data?.store?.name || 'Store overview'}
      />
      <div className="page-body">
        {error && <Alert type="error">{error}</Alert>}

        {data && (
          <>
            {/* Store Info + Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '28px' }}>
              <div className="card">
                <div className="card-title">Store Information</div>
                {[
                  ['Store Name', data.store.name],
                  ['Email', data.store.email],
                  ['Address', data.store.address || '—'],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', marginBottom: '10px', gap: '10px' }}>
                    <div style={{ width: '90px', fontSize: '.78rem', fontWeight: 600, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.04em', paddingTop: '2px', flexShrink: 0 }}>{label}</div>
                    <div style={{ color: 'var(--gray-800)', fontSize: '.9rem' }}>{value}</div>
                  </div>
                ))}
              </div>

              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="card-title">Rating Summary</div>
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                  <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--gray-900)', lineHeight: 1 }}>
                    {data.store.avg_rating ? parseFloat(data.store.avg_rating).toFixed(1) : '—'}
                  </div>
                  <div style={{ margin: '8px 0 4px' }}>
                    {data.store.avg_rating
                      ? <StarDisplay rating={data.store.avg_rating} />
                      : <span style={{ color: 'var(--gray-300)', fontSize: '1.2rem' }}>★★★★★</span>}
                  </div>
                  <div style={{ fontSize: '.85rem', color: 'var(--gray-500)' }}>
                    Based on {data.store.total_ratings} rating{data.store.total_ratings !== 1 ? 's' : ''}
                  </div>
                </div>

                {/* Rating breakdown */}
                {data.store.total_ratings > 0 && (
                  <div>
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = sortedRaters.filter((r) => r.rating === star).length;
                      const pct = data.store.total_ratings > 0
                        ? Math.round((count / data.store.total_ratings) * 100)
                        : 0;
                      return (
                        <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', fontSize: '.8rem' }}>
                          <span style={{ width: '14px', color: 'var(--gray-600)', fontWeight: 600 }}>{star}</span>
                          <span style={{ color: '#f59e0b' }}>★</span>
                          <div style={{ flex: 1, height: '6px', background: 'var(--gray-100)', borderRadius: '99px', overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: '#f59e0b', borderRadius: '99px', transition: 'width .4s ease' }} />
                          </div>
                          <span style={{ width: '28px', textAlign: 'right', color: 'var(--gray-500)' }}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Raters Table */}
            <div className="card" style={{ padding: 0 }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div className="card-title" style={{ marginBottom: 0 }}>Customer Ratings</div>
                  <div style={{ fontSize: '.82rem', color: 'var(--gray-500)', marginTop: '2px' }}>
                    {data.store.total_ratings} customer{data.store.total_ratings !== 1 ? 's' : ''} have rated your store
                  </div>
                </div>
              </div>

              {sortedRaters.length === 0 ? (
                <EmptyState icon="⭐" message="No ratings yet. Your customers haven't rated your store." />
              ) : (
                <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                  <table>
                    <thead>
                      <tr>
                        <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                          <span className="th-sort">Customer Name <SortIcon field="name" /></span>
                        </th>
                        <th onClick={() => handleSort('email')} style={{ cursor: 'pointer' }}>
                          <span className="th-sort">Email <SortIcon field="email" /></span>
                        </th>
                        <th onClick={() => handleSort('rating')} style={{ cursor: 'pointer' }}>
                          <span className="th-sort">Rating <SortIcon field="rating" /></span>
                        </th>
                        <th onClick={() => handleSort('updated_at')} style={{ cursor: 'pointer' }}>
                          <span className="th-sort">Date <SortIcon field="updated_at" /></span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRaters.map((rater) => (
                        <tr key={rater.id}>
                          <td><span style={{ fontWeight: 600 }}>{rater.name}</span></td>
                          <td style={{ color: 'var(--gray-500)' }}>{rater.email}</td>
                          <td>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <StarDisplay rating={rater.rating} />
                              <span style={{ fontSize: '.82rem', fontWeight: 600, color: 'var(--gray-700)' }}>
                                {rater.rating}
                              </span>
                            </span>
                          </td>
                          <td style={{ color: 'var(--gray-500)', fontSize: '.83rem' }}>
                            {new Date(rater.updated_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
