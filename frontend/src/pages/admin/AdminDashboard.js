import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { Spinner, Alert, PageHeader } from '../../components/UI';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(({ data }) => setStats(data))
      .catch(() => setError('Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Platform overview at a glance" />
      <div className="page-body">
        {error && <Alert type="error">{error}</Alert>}
        {loading ? <Spinner /> : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <span className="icon">👥</span>
                <div className="label">Total Users</div>
                <div className="value">{stats.totalUsers.toLocaleString()}</div>
              </div>
              <div className="stat-card">
                <span className="icon">🏪</span>
                <div className="label">Total Stores</div>
                <div className="value">{stats.totalStores.toLocaleString()}</div>
              </div>
              <div className="stat-card">
                <span className="icon">⭐</span>
                <div className="label">Total Ratings</div>
                <div className="value">{stats.totalRatings.toLocaleString()}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="card">
                <div className="card-title">Quick Actions</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <Link to="/admin/users" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                    👥 &nbsp; Manage Users
                  </Link>
                  <Link to="/admin/stores" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
                    🏪 &nbsp; Manage Stores
                  </Link>
                  <Link to="/admin/users?action=add" className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>
                    ➕ &nbsp; Add New User
                  </Link>
                  <Link to="/admin/stores?action=add" className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>
                    ➕ &nbsp; Add New Store
                  </Link>
                </div>
              </div>

              <div className="card">
                <div className="card-title">Platform Summary</div>
                <table style={{ width: '100%', fontSize: '.88rem' }}>
                  <tbody>
                    {[
                      ['Total Registered Users', stats.totalUsers],
                      ['Total Stores on Platform', stats.totalStores],
                      ['Total Ratings Submitted', stats.totalRatings],
                      ['Avg Ratings per Store',
                        stats.totalStores > 0
                          ? (stats.totalRatings / stats.totalStores).toFixed(1)
                          : '—'
                      ],
                    ].map(([label, value]) => (
                      <tr key={label}>
                        <td style={{ padding: '8px 0', color: 'var(--gray-600)', borderBottom: '1px solid var(--gray-100)' }}>{label}</td>
                        <td style={{ padding: '8px 0', fontWeight: '700', textAlign: 'right', borderBottom: '1px solid var(--gray-100)' }}>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
