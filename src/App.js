import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Inventory from './pages/inventory/Inventory';
import Sales from './pages/sales/Sales';
import Reports from './pages/reports/Reports';
import Alerts from './pages/alerts/Alerts';
import Chat from './pages/chat/Chat';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      background: '#0a0e1a',
      color: '#6366f1',
      fontSize: 18,
      fontWeight: 600,
      gap: 12
    }}>
      <div className="spinner" style={{
        width: 32,
        height: 32,
        border: '3px solid #1e293b',
        borderTopColor: '#6366f1'
      }}/>
      Loading...
    </div>
  );
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1a2235',
              color: '#f1f5f9',
              border: '1px solid #2d3748',
              borderRadius: 12,
              fontSize: 14
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff'
              }
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff'
              }
            }
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={
              <Navigate to="/dashboard" />
            } />
            <Route path="dashboard"
              element={<Dashboard />} />
            <Route path="inventory"
              element={<Inventory />} />
            <Route path="sales"
              element={<Sales />} />
            <Route path="reports"
              element={<Reports />} />
            <Route path="alerts"
              element={<Alerts />} />
            <Route path="chat"
              element={<Chat />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;