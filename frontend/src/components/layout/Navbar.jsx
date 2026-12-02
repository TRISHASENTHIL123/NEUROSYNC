import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { Activity, Moon, BookOpen, BarChart3, LogOut, User as UserIcon, Shield, Radio } from 'lucide-react';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    dispatch(logout());
    navigate('/login');
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const role = user.domainRole || user.role;

  const isActive = (path) => location.pathname === path;

  // NEURO_COACH role: Sessions, Plans, Readings links visible.
  // SLEEP_PATIENT role: Sessions, Plans, Readings links visible.
  // RESEARCH_SCIENTIST role: Sessions, Readings, Research Hub links visible.
  // SYSTEM_ADMIN role: Sessions, Plans, Readings, Research Hub links visible.
  const showSessions =
    role === 'NEURO_COACH' ||
    role === 'SLEEP_PATIENT' ||
    role === 'RESEARCH_SCIENTIST' ||
    role === 'SYSTEM_ADMIN';

  const showPlans =
    role === 'NEURO_COACH' ||
    role === 'SLEEP_PATIENT' ||
    role === 'SYSTEM_ADMIN';

  const showReadings =
    role === 'NEURO_COACH' ||
    role === 'SLEEP_PATIENT' ||
    role === 'RESEARCH_SCIENTIST' ||
    role === 'SYSTEM_ADMIN';

  const showResearchHub =
    role === 'RESEARCH_SCIENTIST' ||
    role === 'SYSTEM_ADMIN';

  const showAdmin = role === 'SYSTEM_ADMIN';

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="brand-logo">
          <div className="brand-icon">
            <Moon className="w-5 h-5 text-indigo-400" />
            <Activity className="w-4 h-4 text-emerald-400 absolute bottom-0 right-0" />
          </div>
          <span className="brand-title">NeuroSync</span>
          <span className="brand-subtitle">Sleep Intelligence</span>
        </Link>

        <div className="nav-links">
          {showSessions && (
            <Link
              to="/sessions"
              className={`nav-link ${isActive('/sessions') ? 'active' : ''}`}
            >
              <Moon className="w-4 h-4 mr-2 inline" />
              Sessions
            </Link>
          )}

          {showPlans && (
            <Link
              to="/plans"
              className={`nav-link ${isActive('/plans') ? 'active' : ''}`}
            >
              <BookOpen className="w-4 h-4 mr-2 inline" />
              Plans
            </Link>
          )}

          {showReadings && (
            <Link
              to="/readings"
              className={`nav-link ${isActive('/readings') ? 'active' : ''}`}
            >
              <Radio className="w-4 h-4 mr-2 inline" />
              Readings
            </Link>
          )}

          {showResearchHub && (
            <Link
              to="/research"
              className={`nav-link ${isActive('/research') ? 'active' : ''}`}
            >
              <BarChart3 className="w-4 h-4 mr-2 inline" />
              Research Hub
            </Link>
          )}

          {showAdmin && (
            <Link
              to="/admin"
              className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
            >
              <Shield className="w-4 h-4 mr-2 inline" />
              Admin
            </Link>
          )}
        </div>

        <div className="nav-user">
          <div className="user-profile">
            <div className="user-avatar">
              <UserIcon className="w-4 h-4 text-indigo-300" />
            </div>
            <div className="user-details">
              <span className="user-name">{user.fullName || user.email}</span>
              <span className={`role-badge role-${role?.toLowerCase()}`}>
                {role?.replace('_', ' ')}
              </span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-logout" title="Sign Out">
            <LogOut className="w-4 h-4 mr-1 inline" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
