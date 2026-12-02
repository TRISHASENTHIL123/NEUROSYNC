import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import readingService from '../../services/readingService';
import sessionService from '../../services/sessionService';
import { addReading } from '../../store/slices/readingSlice';
import { notify } from '../NotificationStack';
import { Activity, Heart, Wind, Droplets, AlertTriangle, X } from 'lucide-react';

const ReadingForm = ({ isOpen, onClose, sessionId = '', onReadingAdded }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list: sessionsList, sessions: stateSessions } = useSelector((state) => state.sessions);

  const [selectedSessionId, setSelectedSessionId] = useState(sessionId || '');
  const [activeSessions, setActiveSessions] = useState([]);
  const [heartRate, setHeartRate] = useState('');
  const [respirationRate, setRespirationRate] = useState('');
  const [spO2, setSpO2] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch or filter active RECORDING sessions
  useEffect(() => {
    if (!isOpen) return;

    if (sessionId) {
      setSelectedSessionId(sessionId);
    }

    const availableSessions = (sessionsList?.length ? sessionsList : stateSessions) || [];
    const recordingSessions = availableSessions.filter((s) => s.sessionStatus === 'RECORDING');

    if (recordingSessions.length > 0) {
      setActiveSessions(recordingSessions);
      if (!sessionId && !selectedSessionId) {
        setSelectedSessionId(recordingSessions[0].id);
      }
    } else {
      // Fallback fetch if not loaded in state
      sessionService
        .getSessionsForPatient(user?.id || 1)
        .then((res) => {
          const list = res?.data || res || [];
          const active = (Array.isArray(list) ? list : []).filter(
            (s) => s.sessionStatus === 'RECORDING'
          );
          setActiveSessions(active);
          if (!sessionId && active.length > 0) {
            setSelectedSessionId(active[0].id);
          }
        })
        .catch(() => {});
    }
  }, [isOpen, sessionId, sessionsList, stateSessions, user]);

  if (!isOpen) return null;

  const hrNum = Number(heartRate);
  const spo2Num = Number(spO2);
  const isAnomaly =
    (spO2 !== '' && spo2Num < 90) ||
    (heartRate !== '' && (hrNum > 100 || hrNum < 40));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSessionId) {
      setErrorMsg('Please select an active recording session');
      return;
    }
    if (!heartRate || !respirationRate || !spO2) {
      setErrorMsg('All biometric sensor fields are required');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const readingData = {
      heartRate: Number(heartRate),
      respirationRate: Number(respirationRate),
      spO2: Number(spO2),
    };

    try {
      const res = await readingService.addReading(selectedSessionId, readingData);
      const data = res?.data || res || { ...readingData, recordedAt: new Date().toISOString() };
      dispatch(addReading(data));
      notify('Biometric reading recorded', 'success');

      if (onReadingAdded) onReadingAdded(data);
      if (onClose) onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to record reading');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <h3 className="modal-title">Record Biometric Sensor Telemetry</h3>
          </div>
          <button onClick={onClose} className="modal-close" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && <div className="modal-error">{errorMsg}</div>}

        {isAnomaly && (
          <div className="anomaly-warning">
            <AlertTriangle className="w-4 h-4 text-amber-400 mr-2 flex-shrink-0" />
            <span>
              Values fall outside normal resting baseline. This telemetry reading will be flagged as an anomaly.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Session selector filtered to RECORDING sessions only */}
          <div className="form-group">
            <label>Recording Sleep Session</label>
            {activeSessions.length > 0 ? (
              <select
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                required
              >
                {activeSessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    Session #{s.id} — {s.deviceId} (RECORDING)
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                placeholder="Enter Session ID"
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                required
              />
            )}
          </div>

          <div className="form-group">
            <label className="flex items-center">
              <Heart className="w-4 h-4 text-rose-400 mr-1.5" />
              Heart Rate (BPM)
            </label>
            <input
              type="number"
              min="30"
              max="220"
              placeholder="e.g. 60"
              value={heartRate}
              onChange={(e) => setHeartRate(e.target.value)}
              required
            />
            <span className="field-hint">Normal resting baseline: 50 – 85 BPM</span>
          </div>

          <div className="form-group">
            <label className="flex items-center">
              <Wind className="w-4 h-4 text-sky-400 mr-1.5" />
              Respiration Rate (Breaths / Min)
            </label>
            <input
              type="number"
              min="5"
              max="60"
              placeholder="e.g. 15"
              value={respirationRate}
              onChange={(e) => setRespirationRate(e.target.value)}
              required
            />
            <span className="field-hint">Normal sleep rate: 12 – 18 breaths/min</span>
          </div>

          <div className="form-group">
            <label className="flex items-center">
              <Droplets className="w-4 h-4 text-cyan-400 mr-1.5" />
              Blood Oxygen Saturation SpO2 (%)
            </label>
            <input
              type="number"
              step="0.1"
              min="70"
              max="100"
              placeholder="e.g. 98.5"
              value={spO2}
              onChange={(e) => setSpO2(e.target.value)}
              required
            />
            <span className="field-hint">Normal healthy range: &gt;= 95%</span>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              <span>{submitting ? 'Transmitting...' : 'Submit Telemetry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReadingForm;
