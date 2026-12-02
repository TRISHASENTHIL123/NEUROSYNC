import api from './api';

const readingService = {
  addReading(sessionId, readingData) {
    return api.post(`/sessions/${sessionId}/readings`, readingData);
  },

  getSessionReadings(sessionId) {
    return api.get(`/sessions/${sessionId}/readings`);
  },

  getReadings(sessionId) {
    return this.getSessionReadings(sessionId);
  },
};

export default readingService;
