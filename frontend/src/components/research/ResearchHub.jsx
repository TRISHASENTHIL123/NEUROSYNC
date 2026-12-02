import React, { useEffect, useState } from 'react';
import researchService from '../../services/researchService';
import ErrorHandler from '../ErrorHandler';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  BarChart3,
  AlertTriangle,
  Award,
  RefreshCw,
  Loader2,
} from 'lucide-react';

const COLORS = {
  Excellent: '#10b981', // green
  Good: '#3b82f6',      // blue
  Fair: '#f59e0b',      // amber
  Poor: '#ef4444',      // rose
};

const CATEGORIES = ['Excellent', 'Good', 'Fair', 'Poor'];

const ResearchHub = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await researchService.getStats();
      const data = res?.data || res;
      if (data) {
        setStats(data);
      } else {
        setError('Failed to fetch research analytics');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error loading research metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const pieData = CATEGORIES.map((cat) => ({
    name: cat,
    value: stats?.qualityDistribution?.[cat] || 0,
    color: COLORS[cat],
  }));

  const avgQuality = stats?.averageQualityIndex !== undefined
    ? Number(stats.averageQualityIndex).toFixed(1)
    : '0.0';

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Research & Clinical Intelligence Hub</h1>
          <p className="view-subtitle">
            Population-level telemetry analytics, quality distribution, and autonomic anomaly surveillance
          </p>
        </div>
        {/* Exact button label: "Refresh Data" */}
        <button onClick={fetchStats} className="btn-secondary" disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      <ErrorHandler error={error} onDismiss={() => setError(null)} />

      {loading && !stats ? (
        <div className="flex justify-center items-center py-24">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
        </div>
      ) : stats ? (
        <div className="research-content space-y-8">
          {/* Top KPI Cards */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon-wrapper kpi-indigo">
                <BarChart3 className="w-6 h-6 text-indigo-400" />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Total Sessions</span>
                <span className="kpi-val">{stats.totalSessionsAnalyzed ?? 0}</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrapper kpi-emerald">
                <Award className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Avg Quality Index</span>
                <span className="kpi-val">
                  {avgQuality} <span className="text-sm text-slate-400">({avgQuality} / 100)</span>
                </span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrapper kpi-rose">
                <AlertTriangle className="w-6 h-6 text-rose-400" />
              </div>
              <div className="kpi-body">
                <span className="kpi-label">Anomalies Detected</span>
                <span className="kpi-val text-rose-400">
                  {stats.totalAnomaliesDetected ?? 0}
                </span>
              </div>
            </div>
          </div>

          {/* Recharts PieChart Section */}
          <div className="card mt-8">
            <div className="card-header">
              <h3 className="card-title">Sleep Architecture Quality Distribution</h3>
              <span className="card-subtitle">
                Population breakdown across clinical recovery bands (Excellent, Good, Fair, Poor)
              </span>
            </div>
            <div className="card-body">
              <div style={{ width: '100%', height: 350 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={110}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderColor: '#334155',
                        borderRadius: '0.5rem',
                        color: '#f8fafc',
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default ResearchHub;
