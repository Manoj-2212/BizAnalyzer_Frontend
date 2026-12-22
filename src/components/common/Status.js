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
  <div className="stack" role="status" aria-label="Loading">
    <div className="sheet"><div className="skeleton skeleton-chart" /></div>
    <div className="split">
      <div className="sheet"><div className="skeleton skeleton-chart" /></div>
      <div className="sheet"><div className="skeleton skeleton-chart" /></div>
    </div>
  </div>
);

export const LoadError = ({ onRetry }) => (
  <div className="card empty-state" role="alert">
    <CloudOff size={36} strokeWidth={1.5} />
    <h3>We could not load this page</h3>
    <p>The server may still be starting. Please try again in a moment.</p>
    <button className="btn btn-primary" onClick={() => onRetry()}><RefreshCw size={16} /> Try again</button>
  </div>
);

export const EmptyState = ({ icon: Icon, title, children }) => (
  <div className="empty-state">
    {Icon && <Icon size={36} strokeWidth={1.5} />}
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
