import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setCredentials } from '../store/slices/authSlice';
import authService from '../services/authService';
import { Moon, Activity, Lock, Mail, User, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import ErrorHandler from './ErrorHandler';

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    domainRole: 'SLEEP_PATIENT',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      const role = user.domainRole || user.role;
      if (role === 'RESEARCH_SCIENTIST') {
        navigate('/research');
      } else if (role === 'NEURO_COACH') {
        navigate('/plans');
      } else if (role === 'SYSTEM_ADMIN') {
        navigate('/admin');
      } else {
        navigate('/sessions');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError(null);
  };

  const handleAuthSuccess = (data) => {
    const token = data.token;
    const userObj = {
      id: data.id,
      email: data.email,
      role: data.role || data.domainRole,
      domainRole: data.domainRole || data.role,
      fullName: data.fullName || data.name || '',
    };

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userObj));
    dispatch(setCredentials({ user: userObj, token }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isRegister) {
        const res = await authService.register(formData);
        const data = res?.data || res;
        handleAuthSuccess(data);
      } else {
        const res = await authService.login({
          email: formData.email,
          password: formData.password,
        });
        const data = res?.data || res;
        handleAuthSuccess(data);
      }
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Authentication failed. Please check your credentials.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (email, password) => {
    setFormData((prev) => ({ ...prev, email, password }));
    authService
      .login({ email, password })
      .then((res) => {
        const data = res?.data || res;
        handleAuthSuccess(data);
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message || 'Quick login failed');
      });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-badge">
            <Moon className="w-8 h-8 text-indigo-400" />
            <Activity className="w-5 h-5 text-emerald-400 absolute bottom-0 right-0" />
          </div>
          <h1 className="auth-title">NeuroSync</h1>
          <p className="auth-subtitle">Sleep Intelligence & Clinical Telemetry Platform</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${!isRegister ? 'active' : ''}`}
            onClick={() => {
              setIsRegister(false);
              setError(null);
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${isRegister ? 'active' : ''}`}
            onClick={() => {
              setIsRegister(true);
              setError(null);
            }}
          >
            Create Account
          </button>
        </div>

        <ErrorHandler error={error} onDismiss={() => setError(null)} />

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-wrapper">
                <User className="input-icon" />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" />
              <input
                type="email"
                name="email"
                placeholder="Enter email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" />
              <input
                type="password"
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {isRegister && (
            <div className="form-group">
              <label>Clinical Role</label>
              <div className="input-wrapper">
                <ShieldCheck className="input-icon" />
                <select
                  name="domainRole"
                  value={formData.domainRole}
                  onChange={handleChange}
                  className="role-select"
                >
                  <option value="SLEEP_PATIENT">Sleep Patient (Records biometric sessions)</option>
                  <option value="NEURO_COACH">Neuro Coach (Creates intervention plans)</option>
                  <option value="RESEARCH_SCIENTIST">Research Scientist (Population analytics)</option>
                  <option value="SYSTEM_ADMIN">System Administrator (System stability)</option>
                </select>
              </div>
            </div>
          )}

          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2 inline" />
                Processing...
              </>
            ) : isRegister ? (
              <>
                <span>Register</span>
                <ArrowRight className="w-4 h-4 ml-2 inline" />
              </>
            ) : (
              <>
                <span>Login</span>
                <ArrowRight className="w-4 h-4 ml-2 inline" />
              </>
            )}
          </button>
        </form>

        <div className="demo-accounts-box">
          <span className="demo-title">Quick Demo Logins (Password: password123)</span>
          <div className="demo-grid">
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleQuickLogin('patient@neurosync.com', 'password123')}
            >
              Patient
            </button>
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleQuickLogin('coach@neurosync.com', 'password123')}
            >
              Coach
            </button>
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleQuickLogin('scientist@neurosync.com', 'password123')}
            >
              Scientist
            </button>
            <button
              type="button"
              className="btn-demo"
              onClick={() => handleQuickLogin('admin@neurosync.com', 'password123')}
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
