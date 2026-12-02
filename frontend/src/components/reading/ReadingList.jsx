import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import readingService from '../../services/readingService';
import sessionService from '../../services/sessionService';
import { setReadings } from '../../store/slices/readingSlice';
import ReadingForm from './ReadingForm';
import ErrorHandler from '../ErrorHandler';
import {
  Activity,
  Heart,
  Wind,
  Droplets,
  AlertTriangle,
  X,
  Loader2,
  Plus,
  Radio,
  Lock,
} from 'lucide-react';

const ReadingList = ({
  isOpen = true,
  onClose,
  sessionId = '',
  onAddReadingClick,
}) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list: readingsList, readings: stateReadings } = useSelector((state) => state.readings);
  const { list: sessionsList, sessions: stateSessions } = useSelector((state) => state.sessions);

  const [selectedSessionId, setSelectedSessionId] = useState(sessionId || '');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isReadingFormOpen, setIsReadingFormOpen] = useState(false);

  const role = user?.domainRole || user?.role;
  const isPatientOrAdmin = role === 'SLEEP_PATIENT' || role === 'SYSTEM_ADMIN';
  const isReadOnly = role === 'NEURO_COACH' || role === 'RESEARCH_SCIENTIST';

  // Load sessions list for dropdown
  useEffect(() => {
    const available = (sessionsList?.length ? sessionsList : stateSessions) || [];
    if (available.length > 0) {
      setSessions(available);
      if (!selectedSessionId) {
        setSelectedSessionId(available[0].id);
      }
    } else {
      sessionService
        .getSessionsForPatient(user?.id || 1)
        .then((res) => {
          const list = res?.data || res || [];
          const arr = Array.isArray(list) ? list : [];
          setSessions(arr);
          if (!selectedSessionId && arr.length > 0) {
            setSelectedSessionId(arr[0].id);
          }
        })
        .catch(() => {});
    }
  }, [sessionsList, stateSessions, user, selectedSessionId]);

  // Load readings whenever selectedSessionId changes
  useEffect(() => {
    if (!selectedSessionId) return;

    setLoading(true);
    setError(null);
    readingService
      .getSessionReadings(selectedSessionId)
      .then((res) => {
        const data = res?.data || res || [];
        const list = Array.isArray(data) ? data : [];
        dispatch(setReadings(list));
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message || 'Failed to fetch readings');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [selectedSessionId, dispatch]);

  if (!isOpen) return null;

  const currentSession = sessions.find((s) => String(s.id) === String(selectedSessionId));
  const isSessionRecording = currentSession?.sessionStatus === 'RECORDING';

  const displayedReadings =
    readingsList && readingsList.length > 0 ? readingsList : stateReadings || [];

  const handleOpenAddReading = () => {
    if (onAddReadingClick) {
      onAddReadingClick();
    } else {
      setIsReadingFormOpen(true);
    }
  };

  const content = (
    <div className="readings-container">
      {/* Session selector dropdown & controls */}
      <div
        className="readings-controls-bar"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <label htmlFor="session-select" className="text-sm font-medium text-slate-300">
            Select Session:
          </label>
          <select
            id="session-select"
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            style={{
              background: '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
              borderRadius: '0.375rem',
              padding: '0.5rem 1rem',
            }}
          >
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                Session #{s.id} — {s.deviceId} ({s.sessionStatus})
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Read-Only label for Coach & Scientist */}
          {isReadOnly && (
            <span
              className="badge-read-only"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.25rem 0.75rem',
                borderRadius: '9999px',
                fontSize: '0.875rem',
                fontWeight: 600,
                background: 'rgba(100, 116, 139, 0.2)',
                color: '#94a3b8',
                border: '1px solid #475569',
              }}
            >
              <Lock className="w-3.5 h-3.5 mr-1" />
              Read-Only
            </span>
          )}

          {/* Action button: enabled only when session is RECORDING */}
          {isPatientOrAdmin && (
            <button
              onClick={handleOpenAddReading}
              disabled={!isSessionRecording}
              className="btn-primary"
              title={
                !isSessionRecording
                  ? 'Readings can only be added when session is actively RECORDING'
                  : 'Add Telemetry Reading'
              }
              style={{ opacity: !isSessionRecording ? 0.5 : 1, cursor: !isSessionRecording ? 'not-allowed' : 'pointer' }}
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Add Reading
            </button>
          )}
        </div>
      </div>

      <ErrorHandler error={error} onDismiss={() => setError(null)} />

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      ) : displayedReadings.length === 0 ? (
        <div className="empty-state py-8 text-center">
          <Radio className="w-10 h-10 text-slate-500 mx-auto mb-2" />
          <p className="text-slate-400">No telemetry readings recorded for this session yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="telemetry-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Time Recorded</th>
                <th>Heart Rate</th>
                <th>Respiration Rate</th>
                <th>Oxygen SpO2</th>
                <th>Physiological Status</th>
              </tr>
            </thead>
            <tbody>
              {displayedReadings.map((r, idx) => {
                const isHrAbnormal = r.heartRate && (r.heartRate > 100 || r.heartRate < 40);
                const isSpO2Abnormal = r.spO2 && r.spO2 < 90.0;
                const isAnomaly = isHrAbnormal || isSpO2Abnormal;

                return (
                  <tr key={r.id || idx} className={isAnomaly ? 'row-anomaly' : ''}>
                    <td>{idx + 1}</td>
                    <td className="text-mono">
                      {r.recordedAt
                        ? new Date(r.recordedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })
                        : 'Real-time'}
                    </td>
                    <td>
                      <span className={`telemetry-val ${isHrAbnormal ? 'val-anomaly' : ''}`}>
                        <Heart className="w-3.5 h-3.5 mr-1 inline text-rose-400" />
                        {r.heartRate} bpm
                      </span>
                    </td>
                    <td>
                      <span className="telemetry-val">
                        <Wind className="w-3.5 h-3.5 mr-1 inline text-sky-400" />
                        {r.respirationRate} /min
                      </span>
                    </td>
                    <td>
                      <span className={`telemetry-val ${isSpO2Abnormal ? 'val-anomaly' : ''}`}>
                        <Droplets className="w-3.5 h-3.5 mr-1 inline text-cyan-400" />
                        {r.spO2}%
                      </span>
                    </td>
                    <td>
                      {isAnomaly ? (
                        <span className="badge-anomaly">
                          <AlertTriangle className="w-3 h-3 mr-1 inline" />
                          Anomaly Flagged
                        </span>
                      ) : (
                        <span className="badge-nominal">Nominal</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Embedded Reading Form Modal */}
      <ReadingForm
        isOpen={isReadingFormOpen}
        onClose={() => setIsReadingFormOpen(false)}
        sessionId={selectedSessionId}
        onReadingAdded={() => {
          if (selectedSessionId) {
            readingService.getSessionReadings(selectedSessionId).then((res) => {
              const data = res?.data || res || [];
              dispatch(setReadings(Array.isArray(data) ? data : []));
            });
          }
        }}
      />
    </div>
  );

  // If used as modal (with onClose)
  if (onClose) {
    return (
      <div className="modal-backdrop">
        <div className="modal-card modal-large">
          <div className="modal-header">
            <div className="flex items-center space-x-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              <h3 className="modal-title">Biometric Telemetry Stream – Session #{selectedSessionId}</h3>
            </div>
            <button onClick={onClose} className="modal-close" aria-label="Close modal">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="readings-modal-body">{content}</div>
        </div>
      </div>
    );
  }

  // Standalone view
  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Biometric Telemetry Stream</h1>
          <p className="view-subtitle">Cardiorespiratory & pulse oximetry readings ingested during sleep sessions</p>
        </div>
      </div>
      {content}
    </div>
  );
};

export default ReadingList;
