import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import sessionService from '../../services/sessionService';
import { addSession, updateSession } from '../../store/slices/sessionSlice';
import { notify } from '../NotificationStack';
import { Moon, Play, Cpu, AlertCircle, X, Edit2 } from 'lucide-react';

const SessionForm = ({
  isOpen,
  onClose,
  existingSession = null,
  onSessionStarted,
  onSessionSaved,
}) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const isEditing = Boolean(existingSession);

  const [deviceId, setDeviceId] = useState('');
  const [patientId, setPatientId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (existingSession) {
        setDeviceId(existingSession.deviceId || '');
      } else {
        setDeviceId('');
        setPatientId(user?.id || '');
      }
      setErrorMsg('');
    }
  }, [isOpen, existingSession, user]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      if (isEditing) {
        if (!deviceId.trim()) {
          setErrorMsg('Device ID is required');
          setSubmitting(false);
          return;
        }
        const sessionId = existingSession.id;
        const res = await sessionService.updateSession(sessionId, deviceId.trim());
        const data = res?.data || res;
        dispatch(updateSession({ id: sessionId, deviceId: deviceId.trim(), ...(typeof data === 'object' ? data : {}) }));
        notify('Session updated', 'success');
        if (onSessionSaved) onSessionSaved(data);
      } else {
        if (!patientId) {
          setErrorMsg('Patient ID is required');
          setSubmitting(false);
          return;
        }
        if (!deviceId.trim()) {
          setErrorMsg('Device ID is required');
          setSubmitting(false);
          return;
        }
        const res = await sessionService.startSession(Number(patientId), deviceId.trim());
        const data = res?.data || res;
        if (data) dispatch(addSession(data));
        notify('Session created', 'success');
        if (onSessionStarted) onSessionStarted(data);
        if (onSessionSaved) onSessionSaved(data);
      }

      if (onClose) onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div className="flex items-center space-x-2">
            <Moon className="w-5 h-5 text-indigo-400" />
            <h3 className="modal-title">
              {isEditing ? 'Update Sleep Recording Session' : 'Initiate Sleep Recording Session'}
            </h3>
          </div>
          <button onClick={onClose} className="modal-close" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="modal-error">
            <AlertCircle className="w-4 h-4 mr-2" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          {/* In Edit mode: only Device ID input is shown */}
          {!isEditing && (
            <div className="form-group">
              <label>Patient ID</label>
              <input
                type="number"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Enter Patient ID"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Device ID</label>
            <div className="input-wrapper">
              <Cpu className="input-icon" />
              <input
                type="text"
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                placeholder="Enter Device ID"
                required
              />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {isEditing ? (
                <>
                  <Edit2 className="w-4 h-4 mr-1 inline" />
                  <span>Update Session</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-1 inline" />
                  <span>Create Session</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SessionForm;
