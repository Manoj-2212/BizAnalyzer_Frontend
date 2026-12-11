import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: 'var(--bg-primary)'
    }}>
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div style={{
        flex: 1,
        marginLeft: sidebarOpen ? 260 : 70,
        transition: 'margin-left 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh'
      }}>
        <Header
          onMenuClick={() =>
            setSidebarOpen(!sidebarOpen)}
        />
        <main style={{
          flex: 1,
          padding: '24px 28px',
          maxWidth: 1400,
          width: '100%'
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}