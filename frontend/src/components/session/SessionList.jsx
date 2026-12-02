import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import sessionService from '../../services/sessionService';
import {
  setSessions,
  deleteSession,
  updateSession,
} from '../../store/slices/sessionSlice';
import { notify } from '../NotificationStack';
import SessionForm from './SessionForm';
import ReadingForm from '../reading/ReadingForm';
import ReadingList from '../reading/ReadingList';
import ErrorHandler from '../ErrorHandler';
import {
  Moon,
  Plus,
  Square,
  Activity,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  Cpu,
  Loader2,
} from 'lucide-react';

const SessionList = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list: sessionsList, sessions: stateSessions } = useSelector((state) => state.sessions);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [sessionToEdit, setSessionToEdit] = useState(null);

  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [isReadingFormOpen, setIsReadingFormOpen] = useState(false);
  const [isReadingListOpen, setIsReadingListOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const role = user?.domainRole || user?.role;
  const canManage = role === 'SLEEP_PATIENT' || role === 'SYSTEM_ADMIN';
  const targetPatientId = user?.id || 1;

  const loadSessions = () => {
    setLoading(true);
    setError(null);
    sessionService
      .getSessionsForPatient(targetPatientId)
      .then((res) => {
        const data = res?.data || res || [];
        const list = Array.isArray(data) ? data : [];
        dispatch(setSessions(list));
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message || 'Failed to load sessions');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadSessions();
  }, [targetPatientId]);

  const handleStopSession = async (id) => {
    if (window.confirm('Are you sure you want to stop this sleep recording session? This will finalize telemetry and compute the NeuroScore.')) {
      try {
        const res = await sessionService.stopSession(id);
        const data = res?.data || res;
        if (data && data.id) {
          dispatch(updateSession(data));
        }
        notify('Session stopped and analyzed', 'success');
        loadSessions();
      } catch (err) {
        notify(err.response?.data?.message || 'Failed to stop session', 'error');
      }
    }
  };

  const handleDeleteSession = async (id) => {
    if (window.confirm('Delete this session and all associated biometric telemetry? This cannot be undone.')) {
      try {
        await sessionService.deleteSession(id);
        dispatch(deleteSession(id));
        notify('Session deleted', 'info');
      } catch (err) {
        notify(err.response?.data?.message || 'Failed to delete session', 'error');
      }
    }
  };

  const displayedSessions =
    sessionsList && sessionsList.length > 0 ? sessionsList : stateSessions || [];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'RECORDING':
        return <span className="status-badge status-recording"><span className="pulse-dot"></span>Recording</span>;
      case 'ANALYZED':
        return <span className="status-badge status-analyzed"><CheckCircle className="w-3.5 h-3.5 mr-1 inline" />Analyzed</span>;
      case 'PROCESSING':
        return <span className="status-badge status-processing"><Loader2 className="w-3.5 h-3.5 mr-1 inline animate-spin" />Processing</span>;
      case 'ABORTED':
        return <span className="status-badge status-aborted">Aborted</span>;
      default:
        return <span className="status-badge">{status}</span>;
    }
  };

  const getQualityColor = (qi) => {
    if (qi >= 90) return 'qi-excellent';
    if (qi >= 70) return 'qi-good';
    if (qi >= 50) return 'qi-fair';
    return 'qi-poor';
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Sleep Telemetry & EEG Sessions</h1>
          <p className="view-subtitle">Continuous physiological monitoring, autonomic tracking, and real-time score synthesis</p>
        </div>
        {canManage && (
          <button
            onClick={() => {
              setSessionToEdit(null);
              setIsFormOpen(true);
            }}
            className="btn-primary"
            aria-label="Start New Session"
          >
            <Plus className="w-4 h-4 mr-2" />
            Start New Session
          </button>
        )}
      </div>

      <ErrorHandler error={error} onDismiss={() => setError(null)} />

      {loading && displayedSessions.length === 0 ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
        </div>
      ) : displayedSessions.length === 0 ? (
        <div className="empty-card">
          <Moon className="w-12 h-12 text-slate-500 mb-3" />
          <h3 className="text-lg font-semibold text-slate-300">No active recording sessions</h3>
          <p className="text-slate-400 text-sm mb-4">
            Initialize your biosensor device stream to record sleep architecture and biometric signals.
          </p>
          {canManage && (
            <button
              onClick={() => {
                setSessionToEdit(null);
                setIsFormOpen(true);
              }}
              className="btn-primary"
            >
              Start Session Now
            </button>
          )}
        </div>
      ) : (
        <div className="sessions-list space-y-4">
          {displayedSessions.map((session) => {
            const isRecording = session.sessionStatus === 'RECORDING';
            const isAnalyzed = session.sessionStatus === 'ANALYZED';
            const score = session.neuroScore || session.score;

            return (
              <div key={session.id} className="session-card">
                <div className="session-main">
                  <div className="session-header-row">
                    <div className="session-id-group">
                      <span className="session-id">Session #{session.id}</span>
                      <div className="device-tag">
                        <Cpu className="w-3.5 h-3.5 mr-1" />
                        <span>{session.deviceId}</span>
                      </div>
                    </div>
                    <div>{getStatusBadge(session.sessionStatus)}</div>
                  </div>

                  <div className="session-timing">
                    <Clock className="w-4 h-4 text-slate-400 mr-2 flex-shrink-0" />
                    <span>
                      Started: {session.startTime ? new Date(session.startTime).toLocaleString() : 'N/A'}
                    </span>
                    {session.endTime && (
                      <span className="ml-4">
                        Concluded: {new Date(session.endTime).toLocaleString()}
                      </span>
                    )}
                  </div>

                  {/* NeuroScore Analysis Summary */}
                  {isAnalyzed && score && (
                    <div className="neuro-score-panel">
                      <div className="score-kpi">
                        <span className="score-label">Neuro Quality Index</span>
                        <span className={`score-value ${getQualityColor(score.qualityIndex)}`}>
                          {score.qualityIndex !== undefined ? Math.round(score.qualityIndex) : '--'}
                          <span className="text-xs text-slate-400 ml-1">/ 100</span>
                        </span>
                      </div>
                      <div className="score-kpi">
                        <span className="score-label">Deep Sleep</span>
                        <span className="score-metric">{score.deepSleepPercentage ?? 0}%</span>
                      </div>
                      <div className="score-kpi">
                        <span className="score-label">Autonomic Anomaly</span>
                        <span className={`score-metric ${score.anomalyDetected ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {score.anomalyDetected ? (
                            <span className="flex items-center">
                              <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Flagged
                            </span>
                          ) : (
                            <span className="flex items-center">
                              <CheckCircle className="w-3.5 h-3.5 mr-1" /> Normal
                            </span>
                          )}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="session-actions">
                  {/* Real-time telemetry button */}
                  <button
                    onClick={() => {
                      setSelectedSessionId(session.id);
                      setIsReadingListOpen(true);
                    }}
                    className="btn-secondary"
                  >
                    <Activity className="w-4 h-4 mr-1.5" />
                    Readings
                  </button>

                  {/* Add reading if recording */}
                  {isRecording && canManage && (
                    <button
                      onClick={() => {
                        setSelectedSessionId(session.id);
                        setIsReadingFormOpen(true);
                      }}
                      className="btn-primary"
                    >
                      <Plus className="w-4 h-4 mr-1.5" />
                      Add Reading
                    </button>
                  )}

                  {/* Stop Session button */}
                  {isRecording && canManage && (
                    <button
                      onClick={() => handleStopSession(session.id)}
                      className="btn-danger"
                    >
                      <Square className="w-4 h-4 mr-1.5" />
                      Stop Recording
                    </button>
                  )}

                  {/* Edit Session button */}
                  {canManage && (
                    <button
                      onClick={() => {
                        setSessionToEdit(session);
                        setIsFormOpen(true);
                      }}
                      className="btn-action"
                      title="Edit Device ID"
                    >
                      <Edit2 className="w-4 h-4 text-slate-400" />
                    </button>
                  )}

                  {/* Delete Session button */}
                  {canManage && (
                    <button
                      onClick={() => handleDeleteSession(session.id)}
                      className="btn-action btn-danger"
                      title="Delete Session"
                    >
                      <Trash2 className="w-4 h-4 text-rose-400" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Session Create / Edit Form Modal */}
      <SessionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        existingSession={sessionToEdit}
        onSessionSaved={loadSessions}
      />

      {/* Add Biometric Reading Modal */}
      <ReadingForm
        isOpen={isReadingFormOpen}
        onClose={() => setIsReadingFormOpen(false)}
        sessionId={selectedSessionId}
        onReadingAdded={loadSessions}
      />

      {/* View Biometric Readings Modal */}
      <ReadingList
        isOpen={isReadingListOpen}
        onClose={() => setIsReadingListOpen(false)}
        sessionId={selectedSessionId}
        onAddReadingClick={() => {
          setIsReadingListOpen(false);
          setIsReadingFormOpen(true);
        }}
      />
    </div>
  );
};

export default SessionList;
