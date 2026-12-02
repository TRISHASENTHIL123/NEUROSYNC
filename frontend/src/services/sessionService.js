import api from './api';

const sessionService = {
  startSession(patientId, deviceId) {
    return api.post(`/sessions/start?patientId=${patientId}&deviceId=${encodeURIComponent(deviceId)}`);
  },

  stopSession(sessionId) {
    return api.post(`/sessions/${sessionId}/stop`);
  },

  getSessionsForPatient(patientId) {
    return api.get(`/sessions/patient/${patientId}`);
  },

  getPatientSessions(patientId) {
    return this.getSessionsForPatient(patientId);
  },

  getReadingsForSession(sessionId) {
    return api.get(`/sessions/${sessionId}/readings`);
  },

  updateSession(sessionId, deviceId) {
    return api.put(`/sessions/${sessionId}?deviceId=${encodeURIComponent(deviceId)}`);
  },

  deleteSession(sessionId) {
    return api.delete(`/sessions/${sessionId}`);
  },

  getAnalysis(sessionId) {
    return api.get(`/analysis/${sessionId}`);
  },
};

export default sessionService;
