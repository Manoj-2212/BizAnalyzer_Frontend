import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BellRing, Check, CheckCheck, PackagePlus, PackageX, RefreshCw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from 'api/axios';
import { useApi } from 'hooks/useApi';
import { EmptyState, LoadError } from 'components/common/Status';
import { count } from 'utils/business';

const TYPES = {
  LOW_STOCK: { icon: AlertTriangle, color: 'var(--warn)' },
  DEAD_STOCK: { icon: PackageX, color: 'var(--bad)' }
};
const OTHER = { icon: BellRing, color: 'var(--action)' };
const TABS = [['UNREAD', 'New'], ['DEAD_STOCK', 'Out of stock'], ['LOW_STOCK', 'Running low'], ['ALL', 'All']];
const STEP = 20;

export default function Alerts() {
  const { data, error, busy, reload, setData } = useApi('/alerts');
  const [tab, setTab] = useState('UNREAD');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(STEP);
  const alerts = data || [];
  const unread = alerts.filter(a => !a.isRead);

  const run = async (request, update, message) => {
    try {
      await request();
      setData(update);
      window.dispatchEvent(new Event('alerts-changed'));
    } catch {
      toast.error(message);
    }
  };
  const markRead = (id) => run(() => api.put(`/alerts/${id}/read`),
    list => list.map(a => (a.id === id ? { ...a, isRead: true } : a)), 'Could not update the alert');
  const markAll = () => run(() => api.put('/alerts/mark-all-read'),
    list => list.map(a => ({ ...a, isRead: true })), 'Could not update the alerts');
  const remove = (id) => run(() => api.delete(`/alerts/${id}`),
    list => list.filter(a => a.id !== id), 'Could not delete the alert');

  const q = search.trim().toLowerCase();
  const inTab = (key) => alerts.filter(a =>
    key === 'ALL' || (key === 'UNREAD' ? !a.isRead : a.type === key));
  const rows = inTab(tab).filter(a =>
    (!q || `${a.message} ${a.productName}`.toLowerCase().includes(q)));


  return (
    <div>
      <div className="page-top">
        <div className="page-header"><h1>Alerts</h1></div>
        <div className="page-actions">
          <button className="btn btn-outline" onClick={() => reload()} disabled={busy} aria-label="Refresh alerts"><RefreshCw size={17} className={busy ? 'animate-spin' : ''} /></button>
          <button className="btn btn-primary" onClick={markAll} disabled={!unread.length}><CheckCheck size={16} /> Mark all as read</button>
        </div>
      </div>

      <div className="card flush">
        <div className="tabs" role="group" aria-label="Filter alerts">
          {TABS.map(([key, label]) => (
            <button key={key} aria-pressed={tab === key} onClick={() => { setTab(key); setLimit(STEP); }}>
              {label}{data && <span>{count(inTab(key).length)}</span>}
            </button>
          ))}
        </div>
        <div className="filter-bar">
          <div className="filter-search"><Search size={18} />
            <input type="search" aria-label="Search alerts" placeholder="Search by product" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      {error && !data ? <LoadError onRetry={reload} />
        : !data ? <div>{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton skeleton-row" />)}</div>
        : !rows.length ? (
            <EmptyState icon={CheckCheck} title={tab === 'UNREAD' && !q ? 'Nothing needs restocking' : 'No alerts found'}>
              {tab === 'UNREAD' && !q ? 'New alerts appear here when stock runs low.' : 'Try a different filter.'}
            </EmptyState>
        ) : (
          <ul className="alert-list">
            {rows.slice(0, limit).map(a => {
              const { icon: Icon, color } = TYPES[a.type] || OTHER;
              return (
                <li key={a.id} className={a.isRead ? 'read' : ''} style={{ '--alert': color }}>
                  <Icon size={22} />
                  <div className="alert-text">
                    <b>{a.message}</b>
                    <small>{new Date(a.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small>
                  </div>
                  <div className="row-actions">
                    {a.productName && <Link className="btn btn-outline btn-sm" to={`/inventory?search=${encodeURIComponent(a.productName)}`}><PackagePlus size={15} /> Restock</Link>}
                    {!a.isRead && <button className="icon-btn" title="Mark as read" aria-label="Mark as read" onClick={() => markRead(a.id)}><Check size={17} /></button>}
                    <button className="icon-btn danger" title="Delete" aria-label="Delete alert" onClick={() => remove(a.id)}><Trash2 size={16} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {rows.length > limit && <button className="btn btn-outline show-more" onClick={() => setLimit(limit + STEP)}>Show {count(Math.min(STEP, rows.length - limit))} more</button>}
    </div>
  );
}
