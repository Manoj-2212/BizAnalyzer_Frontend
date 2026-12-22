import React, { lazy } from 'react';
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

const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const Inventory = lazy(() => import('./pages/inventory/Inventory'));
const Sales = lazy(() => import('./pages/sales/Sales'));
const Reports = lazy(() => import('./pages/reports/Reports'));
const Alerts = lazy(() => import('./pages/alerts/Alerts'));
const Chat = lazy(() => import('./pages/chat/Chat'));
const Team = lazy(() => import('./pages/team/Team'));

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" replace /> : children;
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
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={
              <Navigate to="/dashboard" replace />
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
            <Route path="team"
              element={<Team />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
