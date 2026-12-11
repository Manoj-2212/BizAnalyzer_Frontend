import React, { useEffect, useState } from 'react';
import {
  Bell, AlertTriangle, Package,
  TrendingDown, CheckCheck,
  Trash2, RefreshCw
} from 'lucide-react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { DEMO_ALERTS, isDemoMode } from '../../data/demoData';

const alertIcons = {
  LOW_STOCK: AlertTriangle,
  DEAD_STOCK: Package,
  PROFIT_DROP: TrendingDown,
  SALES_INSIGHT: Bell
};

const alertColors = {
  LOW_STOCK: {
    color: '#fbbf24',
    bg: 'rgba(245,158,11,0.1)',
    border: 'rgba(245,158,11,0.2)'
  },
  DEAD_STOCK: {
    color: '#f87171',
    bg: 'rgba(239,68,68,0.1)',
    border: 'rgba(239,68,68,0.2)'
  },
  PROFIT_DROP: {
    color: '#f87171',
    bg: 'rgba(239,68,68,0.1)',
    border: 'rgba(239,68,68,0.2)'
  },
  SALES_INSIGHT: {
    color: '#818cf8',
    bg: 'rgba(99,102,241,0.1)',
    border: 'rgba(99,102,241,0.2)'
  }
};

const severityColors = {
  LOW: '#64748b',
  MEDIUM: '#f59e0b',
  HIGH: '#ef4444',
  CRITICAL: '#dc2626'
};

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const demoMode = isDemoMode();

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    setLoading(true);
    if (isDemoMode()) { setAlerts(DEMO_ALERTS); setLoading(false); return; }
    try {
      const res = await api.get('/alerts');
      setAlerts(
        Array.isArray(res.data)
          ? res.data : []
      );
    } catch {
      toast.error('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    if (demoMode) { setAlerts(prev=>prev.map(a=>a.id===id?{...a,isRead:true}:a)); return; }
    try {
      await api.put(`/alerts/${id}/read`);
      setAlerts(alerts.map(a =>
        a.id === id
          ? { ...a, isRead: true } : a
      ));
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const markAllRead = async () => {
    if (demoMode) { setAlerts(prev=>prev.map(a=>({...a,isRead:true}))); return; }
    try {
      await api.put('/alerts/mark-all-read');
      setAlerts(alerts.map(a => ({
        ...a, isRead: true
      })));
      toast.success(
        'All alerts marked as read!'
      );
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  const deleteAlert = async (id) => {
    if (demoMode) { setAlerts(prev=>prev.filter(a=>a.id!==id)); return; }
    try {
      await api.delete(`/alerts/${id}`);
      setAlerts(
        alerts.filter(a => a.id !== id)
      );
      toast.success('Alert deleted!');
    } catch {
      toast.error('Failed to delete alert');
    }
  };

  const filtered = alerts.filter(a => {
    const matchType = filter === 'ALL' ? true : filter === 'UNREAD' ? !a.isRead : a.type === filter;
    const matchSeverity = severityFilter === 'ALL' || a.severity === severityFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || `${a.title || ''} ${a.message || ''} ${a.type || ''}`.toLowerCase().includes(q);
    return matchType && matchSeverity && matchSearch;
  });

  const unreadCount = alerts.filter(
    a => !a.isRead
  ).length;

  return (
    <div className="fade-in">

      {demoMode && <div className="demo-notice">Demo alert feed · generated from sample inventory levels. Demo actions are isolated from your live database.</div>}
      <div className="alert-extra-filters"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search alert title, description or type..."/><select value={severityFilter} onChange={e=>setSeverityFilter(e.target.value)}><option value="ALL">All severity</option><option value="CRITICAL">Critical</option><option value="HIGH">High</option><option value="MEDIUM">Medium</option><option value="LOW">Low</option></select></div>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24
      }}>
        <div className="page-header"
          style={{ marginBottom: 0 }}>
          <h1>Smart Alerts</h1>
          <p>{unreadCount} unread alerts</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-outline"
            onClick={fetchAlerts}>
            <RefreshCw size={15} />
            Refresh
          </button>
          {unreadCount > 0 && (
            <button
              className="btn btn-primary"
              onClick={markAllRead}>
              <CheckCheck size={15} />
              Mark All Read
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4,1fr)',
        gap: 12,
        marginBottom: 20
      }}>
        {[
          {
            label: 'Total Alerts',
            value: alerts.length,
            color: '#6366f1'
          },
          {
            label: 'Unread',
            value: unreadCount,
            color: '#f59e0b'
          },
          {
            label: 'Low Stock',
            value: alerts.filter(
              a => a.type === 'LOW_STOCK'
            ).length,
            color: '#fbbf24'
          },
          {
            label: 'Critical',
            value: alerts.filter(
              a => a.severity === 'CRITICAL'
            ).length,
            color: '#ef4444'
          }
        ].map(({ label, value, color }) => (
          <div key={label} className="card"
            style={{ padding: '16px 20px' }}>
            <div style={{
              fontSize: 24,
              fontWeight: 800,
              color,
              fontFamily: 'Space Grotesk'
            }}>
              {value}
            </div>
            <div style={{
              fontSize: 12,
              color: 'var(--text-muted)',
              marginTop: 2
            }}>
              {label}
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: 8,
        marginBottom: 16,
        flexWrap: 'wrap'
      }}>
        {[
          { key: 'ALL', label: 'All' },
          { key: 'UNREAD', label: 'Unread' },
          {
            key: 'LOW_STOCK',
            label: 'Low Stock'
          },
          {
            key: 'DEAD_STOCK',
            label: 'Dead Stock'
          },
          {
            key: 'PROFIT_DROP',
            label: 'Profit Drop'
          },
          {
            key: 'SALES_INSIGHT',
            label: 'Insights'
          }
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              padding: '8px 16px',
              borderRadius: 20,
              border: filter === key
                ? '1px solid var(--accent-purple)'
                : '1px solid var(--border)',
              background: filter === key
                ? 'rgba(99,102,241,0.15)'
                : 'var(--bg-card)',
              color: filter === key
                ? '#818cf8'
                : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: filter === key
                ? 600 : 400,
              fontFamily: 'inherit',
              transition: 'all 0.2s'
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {loading ? (
        <div className="loading">
          <div className="spinner"/>
          Loading alerts...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <Bell
              size={48}
              color="#2d3748"
              style={{ margin: '0 auto 12px' }}
            />
            <h3>No alerts found</h3>
            <p>Everything looks good! 🎉</p>
          </div>
        </div>
      ) : (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10
        }}>
          {filtered.map(alert => {
            const colors = alertColors[
              alert.type
            ] || alertColors.SALES_INSIGHT;
            const Icon = alertIcons[
              alert.type
            ] || Bell;

            return (
              <div key={alert.id} style={{
                background: alert.isRead
                  ? 'var(--bg-card)'
                  : colors.bg,
                border: `1px solid ${
                  alert.isRead
                    ? 'var(--border)'
                    : colors.border
                }`,
                borderRadius:
                  'var(--radius-md)',
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                transition: 'all 0.2s',
                opacity: alert.isRead ? 0.7 : 1
              }}>

                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: alert.isRead
                    ? 'var(--bg-secondary)'
                    : colors.bg,
                  border:
                    `1px solid ${colors.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Icon
                    size={20}
                    color={colors.color}
                  />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 4
                  }}>
                    <span style={{
                      fontSize: 14,
                      fontWeight: alert.isRead
                        ? 400 : 600,
                      color: 'var(--text-primary)'
                    }}>
                      {alert.message}
                    </span>
                    {!alert.isRead && (
                      <span style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: colors.color,
                        flexShrink: 0
                      }}/>
                    )}
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12
                  }}>
                    <span style={{
                      fontSize: 11,
                      color: 'var(--text-muted)'
                    }}>
                      {new Date(
                        alert.createdAt
                      ).toLocaleString('en-IN')}
                    </span>
                    {alert.severity && (
                      <span style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: severityColors[
                          alert.severity
                        ] || '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em'
                      }}>
                        {alert.severity}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  gap: 8,
                  flexShrink: 0
                }}>
                  {!alert.isRead && (
                    <button
                      onClick={() =>
                        markRead(alert.id)}
                      style={{
                        background:
                          'rgba(16,185,129,0.1)',
                        border:
                          '1px solid rgba(16,185,129,0.2)',
                        color: '#34d399',
                        padding: '6px 12px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        fontFamily: 'inherit',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4
                      }}>
                      <CheckCheck size={13} />
                      Read
                    </button>
                  )}
                  <button
                    onClick={() =>
                      deleteAlert(alert.id)}
                    style={{
                      background:
                        'rgba(239,68,68,0.1)',
                      border:
                        '1px solid rgba(239,68,68,0.2)',
                      color: '#f87171',
                      padding: '6px 10px',
                      borderRadius: 8,
                      cursor: 'pointer',
                      display: 'flex'
                    }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}