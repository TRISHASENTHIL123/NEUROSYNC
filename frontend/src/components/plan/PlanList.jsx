import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import planService from '../../services/planService';
import { setPlans, deletePlan, updatePlan } from '../../store/slices/planSlice';
import { notify } from '../NotificationStack';
import PlanForm from './PlanForm';
import ErrorHandler from '../ErrorHandler';
import {
  BookOpen,
  Plus,
  Check,
  X,
  Edit2,
  Trash2,
  Clock,
  User,
  Shield,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
} from 'lucide-react';

const PlanList = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list: plansList, plans: statePlans } = useSelector((state) => state.plans);

  const role = user?.domainRole || user?.role;
  const isPatient = role === 'SLEEP_PATIENT';
  const isCoach = role === 'NEURO_COACH' || role === 'SYSTEM_ADMIN';

  // Default patient ID to view
  const [patientId, setPatientId] = useState(user?.id || 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPlanForEdit, setSelectedPlanForEdit] = useState(null);

  // Fetch plans whenever patientId changes
  useEffect(() => {
    if (!patientId) return;

    setLoading(true);
    setError(null);
    planService
      .getPlans(patientId)
      .then((res) => {
        const data = res?.data || res || [];
        const list = Array.isArray(data) ? data : [];
        dispatch(setPlans(list));
      })
      .catch((err) => {
        setError(err.response?.data?.message || err.message || 'Failed to fetch plans');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [patientId, dispatch]);

  const handleStatusChange = async (planId, newStatus) => {
    try {
      await planService.updateStatus(planId, newStatus);
      dispatch(updatePlan({ id: planId, status: newStatus }));
      notify(`Plan status updated to ${newStatus}`, 'success');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update plan status', 'error');
    }
  };

  const handleDeletePlan = async (planId) => {
    if (window.confirm('Are you sure you want to delete this intervention plan?')) {
      try {
        await planService.deletePlan(planId);
        dispatch(deletePlan(planId));
        notify('InterventionPlan deleted', 'info');
      } catch (err) {
        notify(err.response?.data?.message || 'Failed to delete plan', 'error');
      }
    }
  };

  const displayedPlans = plansList && plansList.length > 0 ? plansList : statePlans || [];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return (
          <span className="plan-status-badge status-accepted">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 inline" /> Accepted
          </span>
        );
      case 'REJECTED':
        return (
          <span className="plan-status-badge status-rejected">
            <XCircle className="w-3.5 h-3.5 mr-1 inline" /> Rejected
          </span>
        );
      case 'PENDING':
      default:
        return (
          <span className="plan-status-badge status-pending">
            <AlertCircle className="w-3.5 h-3.5 mr-1 inline" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Clinical Intervention Plans</h1>
          <p className="view-subtitle">
            {isPatient
              ? 'Personalized sleep hygiene protocols prescribed by your neuro-coach'
              : 'Formulate, monitor, and adapt patient sleep rehabilitation plans'}
          </p>
        </div>

        {/* NEURO_COACH sees Add button; SLEEP_PATIENT does NOT */}
        {isCoach && (
          <button
            onClick={() => {
              setSelectedPlanForEdit(null);
              setIsFormOpen(true);
            }}
            className="btn-primary"
            aria-label="Add Plan"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Plan
          </button>
        )}
      </div>

      {/* Patient ID filter input (type="number") */}
      <div className="filter-bar" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="input-wrapper" style={{ display: 'flex', alignItems: 'center', background: '#1e293b', padding: '0.5rem 1rem', borderRadius: '0.5rem' }}>
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <label htmlFor="patient-id-filter" className="text-sm text-slate-300 mr-2">
            Patient ID:
          </label>
          <input
            id="patient-id-filter"
            type="number"
            aria-label="Patient ID"
            placeholder="Enter Patient ID"
            value={patientId}
            onChange={(e) => setPatientId(Number(e.target.value) || '')}
            style={{ background: 'transparent', border: 'none', color: '#fff', width: '120px' }}
          />
        </div>
      </div>

      <ErrorHandler error={error} onDismiss={() => setError(null)} />

      {loading && displayedPlans.length === 0 ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
        </div>
      ) : displayedPlans.length === 0 ? (
        <div className="empty-card">
          <BookOpen className="w-12 h-12 text-slate-500 mb-3" />
          <h3 className="text-lg font-semibold text-slate-300">No intervention plans active</h3>
          <p className="text-slate-400 text-sm mb-4">
            {isPatient
              ? 'No intervention plans found for this patient.'
              : 'Prescribe your first structured clinical intervention plan for this patient.'}
          </p>
          {isCoach && (
            <button
              onClick={() => {
                setSelectedPlanForEdit(null);
                setIsFormOpen(true);
              }}
              className="btn-primary"
            >
              Add Plan
            </button>
          )}
        </div>
      ) : (
        <div className="plans-grid">
          {displayedPlans.map((plan) => (
            <div key={plan.id} className="plan-card">
              <div className="plan-card-header">
                <div>
                  <h3 className="plan-title">{plan.planName}</h3>
                  <div className="plan-meta">
                    <Clock className="w-3.5 h-3.5 mr-1 inline text-slate-400" />
                    <span>
                      {plan.createdAt ? new Date(plan.createdAt).toLocaleDateString() : 'Active'}
                    </span>
                    {plan.coachName && (
                      <span className="ml-3">
                        <Shield className="w-3.5 h-3.5 mr-1 inline text-indigo-400" />
                        Coach: {plan.coachName}
                      </span>
                    )}
                    {plan.patientName && (
                      <span className="ml-3">
                        <User className="w-3.5 h-3.5 mr-1 inline text-emerald-400" />
                        Patient: {plan.patientName}
                      </span>
                    )}
                  </div>
                </div>
                <div>{getStatusBadge(plan.status)}</div>
              </div>

              <div className="plan-instruction-box">
                <div className="instruction-heading">Protocol Instructions & Guidelines:</div>
                <pre className="instruction-content">{plan.instructionSet}</pre>
              </div>

              <div className="plan-card-footer">
                {/* Patient Actions: Accept and Reject buttons */}
                {isPatient && (
                  <div className="plan-patient-actions">
                    <button
                      onClick={() => handleStatusChange(plan.id, 'ACCEPTED')}
                      className={`btn-sm ${plan.status === 'ACCEPTED' ? 'btn-accepted' : 'btn-outline-accept'}`}
                      disabled={plan.status === 'ACCEPTED'}
                    >
                      <Check className="w-4 h-4 mr-1 inline" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleStatusChange(plan.id, 'REJECTED')}
                      className={`btn-sm ${plan.status === 'REJECTED' ? 'btn-rejected' : 'btn-outline-reject'}`}
                      disabled={plan.status === 'REJECTED'}
                    >
                      <X className="w-4 h-4 mr-1 inline" />
                      Reject
                    </button>
                  </div>
                )}

                {/* Coach / Admin Actions: Edit and Delete buttons */}
                {isCoach && (
                  <div className="plan-admin-actions">
                    <button
                      onClick={() => {
                        setSelectedPlanForEdit(plan);
                        setIsFormOpen(true);
                      }}
                      className="btn-action"
                      title="Edit Plan"
                    >
                      <Edit2 className="w-4 h-4 text-slate-400 mr-1 inline" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      className="btn-action btn-danger"
                      title="Delete Plan"
                    >
                      <Trash2 className="w-4 h-4 text-rose-400 mr-1 inline" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Plan Form Modal */}
      <PlanForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        existingPlan={selectedPlanForEdit}
        initialData={selectedPlanForEdit}
        planId={selectedPlanForEdit?.id}
        onSaved={() => {
          if (patientId) {
            planService.getPlans(patientId).then((res) => {
              const data = res?.data || res || [];
              dispatch(setPlans(Array.isArray(data) ? data : []));
            });
          }
        }}
      />
    </div>
  );
};

export default PlanList;
