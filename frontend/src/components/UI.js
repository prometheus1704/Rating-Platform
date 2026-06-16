import React, { useState } from 'react';

// ─── Alert ────────────────────────────────────────────────
export const Alert = ({ type = 'error', children }) => {
  const icons = { error: '⚠️', success: '✅', info: 'ℹ️' };
  return (
    <div className={`alert alert-${type}`}>
      <span>{icons[type]}</span>
      <span>{children}</span>
    </div>
  );
};

// ─── Loading Spinner ─────────────────────────────────────
export const Spinner = () => (
  <div className="loading"><div className="spinner" /></div>
);

// ─── Star Rating Display ──────────────────────────────────
export const StarDisplay = ({ rating, max = 5 }) => (
  <span className="stars">
    {Array.from({ length: max }, (_, i) => (
      <span key={i} className={`star ${i < Math.round(rating) ? 'filled' : ''}`}>★</span>
    ))}
  </span>
);

// ─── Interactive Star Picker ──────────────────────────────
export const StarPicker = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`star interactive ${n <= (hover || value) ? 'filled' : ''}`}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
        >★</span>
      ))}
    </span>
  );
};

// ─── Role Badge ──────────────────────────────────────────
export const RoleBadge = ({ role }) => {
  const labels = { admin: 'Admin', user: 'User', store_owner: 'Store Owner' };
  return <span className={`badge badge-${role}`}>{labels[role] || role}</span>;
};

// ─── Modal ───────────────────────────────────────────────
export const Modal = ({ title, onClose, footer, children }) => (
  <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div className="modal">
      <div className="modal-header">
        <h3>{title}</h3>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">{children}</div>
      {footer && <div className="modal-footer">{footer}</div>}
    </div>
  </div>
);

// ─── Sort Icon ───────────────────────────────────────────
export const SortIcon = ({ field, sortBy, sortOrder }) => {
  if (sortBy !== field) return <span style={{ color: 'var(--gray-300)', fontSize: '.7rem' }}>⇅</span>;
  return <span style={{ color: 'var(--brand)', fontSize: '.75rem' }}>{sortOrder === 'asc' ? '↑' : '↓'}</span>;
};

// ─── Sortable Table Header ────────────────────────────────
export const SortableTh = ({ field, label, sortBy, sortOrder, onSort }) => (
  <th onClick={() => onSort(field)}>
    <span className="th-sort">
      {label} <SortIcon field={field} sortBy={sortBy} sortOrder={sortOrder} />
    </span>
  </th>
);

// ─── Page Header ─────────────────────────────────────────
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="page-header flex-between">
    <div>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

// ─── Empty State ─────────────────────────────────────────
export const EmptyState = ({ icon = '📭', message = 'Nothing to show here.' }) => (
  <div className="empty-state">
    <div className="icon">{icon}</div>
    <p>{message}</p>
  </div>
);
