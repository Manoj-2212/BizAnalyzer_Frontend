import React from 'react';
import { CloudOff, RefreshCw } from 'lucide-react';

export const TableSkeleton = ({ rows = 6, cols = 5 }) =>
  Array.from({ length: rows }, (_, row) => (
    <tr key={row}>
      {Array.from({ length: cols }, (_, col) => (
        <td key={col}><div className="skeleton" /></td>
      ))}
    </tr>
  ));

export const PageSkeleton = () => (
  <div aria-label="Loading" role="status">
    <div className="metric-grid">
      {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton skeleton-card" />)}
    </div>
    <div className="analytics-grid main-charts" style={{ marginTop: 20 }}>
      <div className="skeleton skeleton-chart" />
      <div className="skeleton skeleton-chart" />
    </div>
  </div>
);

export const LoadError = ({ onRetry }) => (
  <div className="card empty-state" role="alert">
    <CloudOff size={44} />
    <h3>We could not load this page</h3>
    <p>The server may still be starting. Please try again in a moment.</p>
    <button className="btn btn-primary" onClick={() => onRetry()}><RefreshCw size={16} /> Try again</button>
  </div>
);

export const EmptyState = ({ icon: Icon, title, children }) => (
  <div className="empty-state">
    {Icon && <Icon size={44} />}
    <h3>{title}</h3>
    <p>{children}</p>
  </div>
);

export const Pager = ({ page, totalPages, total, noun, onChange }) => (
  <div className="pager">
    <span>{total.toLocaleString('en-IN')} {noun}</span>
    {totalPages > 1 && (
      <div>
        <button className="btn btn-outline btn-sm" disabled={page === 0} onClick={() => onChange(page - 1)}>Previous</button>
        <span>Page {page + 1} of {totalPages}</span>
        <button className="btn btn-outline btn-sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    )}
  </div>
);
