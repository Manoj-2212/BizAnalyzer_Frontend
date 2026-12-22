import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, BookOpenText, FileChartColumn, LogOut, Menu, MessageCircleQuestion, Moon, Package,
  Plus, ReceiptIndianRupee, Sun, Users
} from 'lucide-react';
import api from 'api/axios';
import { useAuth } from 'context/AuthContext';
import { useTheme } from 'hooks/useTheme';

const PAGES = [
  { to: '/dashboard', label: 'Today', icon: BookOpenText, color: 'var(--violet)' },
  { to: '/sales', label: 'Sales', icon: ReceiptIndianRupee, color: 'var(--lamp)' },
  { to: '/inventory', label: 'Stock', icon: Package, color: 'var(--mint)' },
  { to: '/alerts', label: 'Alerts', icon: Bell, color: 'var(--coral)' },
  { to: '/reports', label: 'Reports', icon: FileChartColumn, color: 'var(--sky)' },
  { to: '/chat', label: 'Assistant', icon: MessageCircleQuestion, color: 'var(--pink)' },
  { to: '/team', label: 'Team', icon: Users, color: 'var(--lime)', adminOnly: true }
];

const typing = (el) => el.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName);

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const [dark, toggleTheme] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [alerts, setAlerts] = useState(0);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    const page = PAGES.find(p => p.to === pathname);
    document.title = `${page ? page.label : 'BizAnalyzer'} | BizAnalyzer`;
  }, [pathname]);

  const loadAlerts = useCallback(() => {
    api.get('/alerts/unread-count').then(r => setAlerts(Number(r.data) || 0)).catch(() => {});
  }, []);
  useEffect(() => {
    loadAlerts();
    window.addEventListener('alerts-changed', loadAlerts);
    return () => window.removeEventListener('alerts-changed', loadAlerts);
  }, [loadAlerts]);

  // N starts a new sale from any page.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
      if (e.key.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (typing(e.target) || document.querySelector('[role=dialog]')) return;
      e.preventDefault();
      navigate('/sales?new=1');
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigate]);

  const badge = alerts > 0 && <span className="count">{alerts > 99 ? '99+' : alerts}</span>;

  return (
    <div className={`shell ${menuOpen ? 'menu-open' : ''}`}>
      <header className="phone-top">
        <div className="brand"><img src="/favicon.svg" alt="" />BizAnalyzer</div>
        <Link className="icon-btn" to="/alerts" aria-label={`Alerts, ${alerts} unread`}><Bell size={22} />{badge}</Link>
      </header>

      <button className="scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
      <aside className="side" id="menu">
        <div className="brand"><img src="/favicon.svg" alt="" />BizAnalyzer</div>
        <Link className="btn btn-primary" to="/sales?new=1" title="Press N on any page"><Plus size={19} /> New sale</Link>
        <nav aria-label="Pages">
          {PAGES.filter(p => !p.adminOnly || isAdmin).map(({ to, label, icon: Icon, color }) => (
            <NavLink key={to} to={to} style={{ '--tile': color }}><span className="tile"><Icon size={19} /></span>{label}{to === '/alerts' && badge}</NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <p><span className="avatar">{user?.username?.[0]?.toUpperCase()}</span><span><b>{user?.username}</b><small>{isAdmin ? 'Admin' : 'Staff'}</small></span></p>
          <button className="side-action" onClick={toggleTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}{dark ? 'Light colours' : 'Dark colours'}</button>
          <button className="side-action" onClick={() => { logout(); navigate('/login'); }}><LogOut size={18} />Sign out</button>
        </div>
      </aside>

      <main className="page">
        <Suspense fallback={<div className="loading"><div className="spinner" />Loading...</div>}>
          <Outlet />
        </Suspense>
      </main>

      <nav className="phone-tabs" aria-label="Main">
        <NavLink to="/dashboard"><BookOpenText size={22} />Today</NavLink>
        <NavLink to="/sales" end><ReceiptIndianRupee size={22} />Sales</NavLink>
        <Link className="sell" to="/sales?new=1"><Plus size={24} />New sale</Link>
        <NavLink to="/inventory"><Package size={22} />Stock</NavLink>
        <button aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen(true)}><Menu size={22} />More</button>
      </nav>
    </div>
  );
}
