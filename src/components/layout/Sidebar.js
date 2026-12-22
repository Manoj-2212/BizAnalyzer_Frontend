import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Bell,
  MessageSquareText,
  TrendingUp,
  ChevronLeft,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  {
    to: '/dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
    color: '#6366f1'
  },
  {
    to: '/inventory',
    icon: Package,
    label: 'Inventory',
    color: '#10b981'
  },
  {
    to: '/sales',
    icon: ShoppingCart,
    label: 'Sales & Billing',
    color: '#f59e0b'
  },
  {
    to: '/reports',
    icon: BarChart3,
    label: 'Reports',
    color: '#3b82f6'
  },
  {
    to: '/alerts',
    icon: Bell,
    label: 'Smart Alerts',
    color: '#ef4444'
  },
  {
    to: '/chat',
    icon: MessageSquareText,
    label: 'AI Assistant',
    color: '#06b6d4'
  },
];

export default function Sidebar({ isOpen, onToggle }) {
  const { user, isAdmin } = useAuth();
  const items = isAdmin
    ? [...navItems, { to: '/team', icon: Users, label: 'Team', color: '#e58bb5' }]
    : navItems;

  return (
    <aside className="sidebar" style={{
      minHeight: '100vh',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 200,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>

      {/* Logo */}
      <div style={{
        padding: '20px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 70
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: 'var(--gradient-purple)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: 'var(--shadow-purple)'
          }}>
            <TrendingUp size={20} color="white" />
          </div>
          {isOpen && (
            <div>
              <div style={{
                fontWeight: 800,
                fontSize: 15,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-heading)'
              }}>
                BizAnalyzer
              </div>
              <div style={{
                fontSize: 11,
                color: 'var(--accent-purple)',
                fontWeight: 500
              }}>
                Sales and stock
              </div>
            </div>
          )}
        </div>
        {isOpen && (
          <button onClick={onToggle} aria-label="Collapse menu" style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4,
            borderRadius: 6,
            display: 'flex'
          }}>
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav style={{
        flex: 1,
        padding: '12px 10px',
        overflowY: 'auto'
      }}>
        {items.map(({
          to, icon: Icon, label, color
        }) => (
          <NavLink
            key={to}
            to={to}
            title={!isOpen ? label : undefined}
            aria-label={label}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '11px 12px',
              borderRadius: 10,
              textDecoration: 'none',
              marginBottom: 4,
              color: isActive
                ? 'var(--text-primary)'
                : 'var(--text-muted)',
              background: isActive
                ? 'rgba(99,102,241,0.12)'
                : 'transparent',
              borderLeft: isActive
                ? `3px solid ${color}`
                : '3px solid transparent',
              fontWeight: isActive ? 600 : 400,
              fontSize: 14,
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
              overflow: 'hidden'
            })}
          >
            <Icon
              size={19}
              style={{ flexShrink: 0 }}
            />
            {isOpen && label}
          </NavLink>
        ))}
      </nav>

      {/* User Info */}
      {isOpen && (
        <div style={{
          padding: '16px',
          borderTop: '1px solid var(--border)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px',
            background: 'var(--bg-card)',
            borderRadius: 10,
            border: '1px solid var(--border)'
          }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'var(--gradient-purple)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 14,
              color: 'white',
              flexShrink: 0
            }}>
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--text-primary)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {user?.username}
              </div>
              <div style={{
                fontSize: 11,
                color: 'var(--accent-purple)',
                fontWeight: 500
              }}>
                {isAdmin ? 'Admin' : 'Staff'}
              </div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
