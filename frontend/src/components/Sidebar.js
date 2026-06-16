import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/users', icon: '👥', label: 'Users' },
  { to: '/admin/stores', icon: '🏪', label: 'Stores' },
];

const userLinks = [
  { to: '/stores', icon: '🏪', label: 'Browse Stores' },
  { to: '/profile', icon: '👤', label: 'My Profile' },
];

const ownerLinks = [
  { to: '/owner/dashboard', icon: '📊', label: 'My Store' },
  { to: '/profile', icon: '👤', label: 'My Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const links =
    user?.role === 'admin' ? adminLinks :
    user?.role === 'store_owner' ? ownerLinks :
    userLinks;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>Rate<span>Store</span></h2>
        <div style={{ fontSize: '.75rem', color: 'var(--gray-400)', marginTop: '4px' }}>Platform</div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-label">Navigation</div>
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <strong>{user?.name?.split(' ')[0] || 'User'}</strong>
          {user?.email}
        </div>
        <button className="btn btn-secondary btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
