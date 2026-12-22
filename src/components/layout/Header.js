import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from 'api/axios';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/inventory': 'Inventory',
  '/sales': 'Sales & Billing',
  '/reports': 'Reports & Insights',
  '/alerts': 'Smart Alerts',
  '/chat': 'AI Assistant',
  '/team': 'Team'
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [alertCount, setAlertCount] = useState(0);

  const title = pageTitles[location.pathname]
    || 'Dashboard';

  useEffect(() => {
    document.title = `${title} | BizAnalyzer`;
  }, [title]);

  useEffect(() => {
    const load = () => api.get('/alerts/unread-count')
      .then(res => setAlertCount(res.data))
      .catch(() => {});
    load();
    window.addEventListener('alerts-changed', load);
    return () => window.removeEventListener('alerts-changed', load);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="app-header" style={{
      height: 70,
      background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16
      }}>
        <button onClick={onMenuClick} aria-label="Toggle menu" style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          padding: 8,
          borderRadius: 8,
          display: 'flex',
          transition: 'all 0.2s'
        }}>
          <Menu size={20} />
        </button>
        <div>
          <h2 style={{
            fontSize: 18,
            fontWeight: 700,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-heading)'
          }}>
            {title}
          </h2>
          <p className="header-date" style={{
            fontSize: 12,
            color: 'var(--text-muted)',
            marginTop: 1
          }}>
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8
      }}>
        <button
          onClick={() => navigate('/alerts')}
          aria-label={`Alerts, ${alertCount} unread`}
          style={{
            position: 'relative',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: 9,
            borderRadius: 10,
            display: 'flex',
            transition: 'all 0.2s'
          }}>
          <Bell size={18} />
          {alertCount > 0 && (
            <span style={{
              position: 'absolute',
              top: -4,
              right: -4,
              background: 'var(--accent-red)',
              color: 'white',
              fontSize: 10,
              fontWeight: 700,
              width: 18,
              height: 18,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>

        <button onClick={handleLogout} aria-label="Logout" style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.2)',
          color: '#f87171',
          cursor: 'pointer',
          padding: '8px 14px',
          borderRadius: 10,
          fontSize: 13,
          fontWeight: 600,
          fontFamily: 'inherit',
          transition: 'all 0.2s'
        }}>
          <LogOut size={15} />
          <span className="logout-label">Logout</span>
        </button>
      </div>
    </header>
  );
}
