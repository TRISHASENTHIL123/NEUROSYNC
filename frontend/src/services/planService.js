import api from './api';

const planService = {
  getPlans(patientId) {
    return api.get(`/coaching/plans/patient/${patientId}`);
  },

  getPatientPlans(patientId) {
    return this.getPlans(patientId);
  },

  getCoachPlans(coachId) {
    return api.get(`/coaching/plans/coach/${coachId}`);
  },

  getPlanById(id) {
    return api.get(`/coaching/plans/${id}`);
  },

  createPlan(coachId, patientId, planName, instructionSet) {
    return api.post(
      `/coaching/plans?coachId=${coachId}&patientId=${patientId}&planName=${encodeURIComponent(planName)}`,
      { instructionSet }
    );
  },

  updatePlan(id, planName, instructionSet) {
    return api.put(
      `/coaching/plans/${id}?planName=${encodeURIComponent(planName)}`,
      { instructionSet }
    );
  },

  updateStatus(id, status) {
    return api.patch(`/coaching/plans/${id}/status?status=${status}`);
  },

  updatePlanStatus(id, status) {
    return this.updateStatus(id, status);
  },

  deletePlan(id) {
    return api.delete(`/coaching/plans/${id}`);
  },
};

export default planService;
