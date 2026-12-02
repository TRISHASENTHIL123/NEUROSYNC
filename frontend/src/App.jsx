import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Navbar from './components/layout/Navbar';
import Login from './components/Login';
import SessionList from './components/session/SessionList';
import PlanList from './components/plan/PlanList';
import ReadingList from './components/reading/ReadingList';
import ResearchHub from './components/research/ResearchHub';
import NotificationStack from './components/NotificationStack';
import ErrorHandler from './components/ErrorHandler';
import researchService from './services/researchService';
import { CheckCircle, Users } from 'lucide-react';
import './App.css';

// Admin System View Component
const AdminDashboard = () => {
  const [adminStats, setAdminStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      researchService.getAdminStats(),
      researchService.getAllUsers(),
    ])
      .then(([statsRes, usersRes]) => {
        const stats = statsRes?.data !== undefined ? statsRes.data : statsRes;
        const usersList = usersRes?.data !== undefined ? usersRes.data : usersRes;
        if (stats) setAdminStats(stats);
        if (Array.isArray(usersList)) setUsers(usersList);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">System Administration & Health</h1>
          <p className="view-subtitle">Core platform runtime metrics, role authorization, and account registry</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon-wrapper kpi-emerald">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">System Health Status</span>
            <span className="kpi-val text-emerald-400">{adminStats || 'System is stable'}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon-wrapper kpi-indigo">
            <Users className="w-6 h-6 text-indigo-400" />
          </div>
          <div className="kpi-body">
            <span className="kpi-label">Registered Accounts</span>
            <span className="kpi-val">{users.length}</span>
          </div>
        </div>
      </div>

      <div className="card mt-8">
        <div className="card-header">
          <h3 className="card-title">Registered Accounts Directory</h3>
        </div>
        <div className="table-responsive">
          <table className="telemetry-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Domain Role</th>
                <th>Registration Date</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const role = u.domainRole || u.role;
                return (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td className="font-semibold text-slate-200">{u.fullName || u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge role-${role?.toLowerCase()}`}>
                        {role}
                      </span>
                    </td>
                    <td>{u.registrationDate ? new Date(u.registrationDate).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Protected Route wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user.domainRole || user.role;
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Root Router Redirector
const RootRedirect = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const role = user.domainRole || user.role;
  switch (role) {
    case 'RESEARCH_SCIENTIST':
      return <Navigate to="/research" replace />;
    case 'NEURO_COACH':
      return <Navigate to="/plans" replace />;
    case 'SYSTEM_ADMIN':
      return <Navigate to="/admin" replace />;
    case 'SLEEP_PATIENT':
    default:
      return <Navigate to="/sessions" replace />;
  }
};

function App() {
  return (
    <Router>
      <ErrorHandler>
        <div className="app-shell">
          <Navbar />
          <NotificationStack />
          <main className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<RootRedirect />} />

              <Route
                path="/sessions"
                element={
                  <ProtectedRoute allowedRoles={['SLEEP_PATIENT', 'NEURO_COACH', 'RESEARCH_SCIENTIST', 'SYSTEM_ADMIN']}>
                    <SessionList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/plans"
                element={
                  <ProtectedRoute allowedRoles={['NEURO_COACH', 'SLEEP_PATIENT', 'SYSTEM_ADMIN']}>
                    <PlanList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/readings"
                element={
                  <ProtectedRoute allowedRoles={['NEURO_COACH', 'SLEEP_PATIENT', 'RESEARCH_SCIENTIST', 'SYSTEM_ADMIN']}>
                    <ReadingList />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/research"
                element={
                  <ProtectedRoute allowedRoles={['RESEARCH_SCIENTIST', 'SYSTEM_ADMIN']}>
                    <ResearchHub />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['SYSTEM_ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </ErrorHandler>
    </Router>
  );
}

export default App;
