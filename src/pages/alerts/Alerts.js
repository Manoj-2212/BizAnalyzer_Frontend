import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BellRing, Check, CheckCheck, PackagePlus, PackageX, PartyPopper, RefreshCw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from 'api/axios';
import { useApi } from 'hooks/useApi';
import { EmptyState, LoadError } from 'components/common/Status';
import { count } from 'utils/business';

const TYPES = {
  LOW_STOCK: { icon: AlertTriangle, color: '#fbbf24' },
  DEAD_STOCK: { icon: PackageX, color: '#f87171' }
};
const OTHER = { icon: BellRing, color: '#a5b4fc' };
const SEVERITY = { CRITICAL: '#f87171', HIGH: '#fb923c', MEDIUM: '#fbbf24', LOW: '#94a3b8' };
const TABS = [['UNREAD', 'Unread'], ['ALL', 'All'], ['DEAD_STOCK', 'Out of stock'], ['LOW_STOCK', 'Low stock']];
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
  const rows = alerts.filter(a =>
    (tab === 'ALL' || (tab === 'UNREAD' ? !a.isRead : a.type === tab)) &&
    (!q || `${a.message} ${a.productName}`.toLowerCase().includes(q)));

  const stats = [
    ['Unread', unread.length, '#a5b4fc'],
    ['Out of stock', unread.filter(a => a.type === 'DEAD_STOCK').length, '#f87171'],
    ['Low stock', unread.filter(a => a.type === 'LOW_STOCK').length, '#fbbf24']
  ];

  return (
    <div className="fade-in">
      <div className="page-top">
        <div className="page-header"><h1>Smart Alerts</h1><p>Products that need your attention</p></div>
        <div className="page-actions">
          <button className="btn btn-outline" onClick={() => reload()} disabled={busy} aria-label="Refresh alerts"><RefreshCw size={17} className={busy ? 'animate-spin' : ''} /></button>
          <button className="btn btn-primary" onClick={markAll} disabled={!unread.length}><CheckCheck size={16} /> Mark all read</button>
        </div>
      </div>

      <div className="stat-row three">
        {stats.map(([label, value, color]) => (
          <div className="card" key={label}><span>{label}</span><strong style={{ color }}>{data ? count(value) : <i className="skeleton" />}</strong></div>
        ))}
      </div>

      <div className="alert-tools">
        <div className="tabs" role="group" aria-label="Filter alerts">
          {TABS.map(([key, label]) => (
            <button key={key} aria-pressed={tab === key} onClick={() => { setTab(key); setLimit(STEP); }}>{label}</button>
          ))}
        </div>
        <div className="filter-search"><Search size={18} />
          <input type="search" aria-label="Search alerts" placeholder="Search by product" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {error && !data ? <LoadError onRetry={reload} />
        : !data ? <div>{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton skeleton-row" />)}</div>
        : !rows.length ? (
          <div className="card">
            <EmptyState icon={PartyPopper} title={tab === 'UNREAD' && !q ? 'You are all caught up' : 'No alerts found'}>
              {tab === 'UNREAD' && !q ? 'New alerts appear here when stock runs low.' : 'Try a different filter.'}
            </EmptyState>
          </div>
        ) : (
          <ul className="alert-list">
            {rows.slice(0, limit).map(a => {
              const { icon: Icon, color } = TYPES[a.type] || OTHER;
              return (
                <li key={a.id} className={a.isRead ? 'read' : ''} style={{ '--alert': color }}>
                  <span className="alert-icon"><Icon size={20} /></span>
                  <div className="alert-text">
                    <b>{a.message}</b>
                    <small><span style={{ color: SEVERITY[a.severity] }}>{a.severity}</span> {new Date(a.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small>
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
      {rows.length > limit && <button className="btn btn-outline show-more" onClick={() => setLimit(limit + STEP)}>Show more ({count(rows.length - limit)} left)</button>}
    </div>
  );
}
