import React, { Suspense, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const isMobile = () => window.innerWidth <= 768;

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobile());
  const { pathname } = useLocation();
  const toggle = () => setSidebarOpen(open => !open);

  // On phones the menu covers the page, so close it after navigating.
  useEffect(() => {
    if (isMobile()) setSidebarOpen(false);
  }, [pathname]);

  return (
    <div className={`app-shell ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <Sidebar isOpen={sidebarOpen} onToggle={toggle} />
      <div className="sidebar-backdrop" onClick={toggle} />
      <div className="app-content">
        <Header onMenuClick={toggle} />
        <main className="app-main">
          <Suspense fallback={
            <div className="loading"><div className="spinner" />Loading...</div>
          }>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
