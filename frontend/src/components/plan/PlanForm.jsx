import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import planService from '../../services/planService';
import researchService from '../../services/researchService';
import { notify } from '../NotificationStack';
import { updatePlan, addPlan } from '../../store/slices/planSlice';
import { BookOpen, X, Check, AlertCircle } from 'lucide-react';

const PlanForm = ({
  isOpen,
  onClose,
  planId,
  initialData = null,
  existingPlan = null,
  onSaved,
}) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const planToEdit = existingPlan || initialData;
  const isEditing = Boolean(planId || planToEdit);

  const [patientId, setPatientId] = useState('');
  const [planName, setPlanName] = useState('');
  const [instructionSet, setInstructionSet] = useState('');
  const [patients, setPatients] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const firstInputRef = useRef(null);

  // Auto-focus first field in edit mode
  useEffect(() => {
    if (isOpen && isEditing && firstInputRef.current) {
      firstInputRef.current.focus();
    }
  }, [isOpen, isEditing]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Load existing plan data or fetch by planId if initialData is null
  useEffect(() => {
    if (!isOpen) return;

    if (planToEdit) {
      setPlanName(planToEdit.planName || '');
      setInstructionSet(planToEdit.instructionSet || '');
      setPatientId(planToEdit.patientId || planToEdit.patient?.id || '');
    } else if (planId) {
      planService
        .getPlanById(planId)
        .then((res) => {
          const data = res?.data || res;
          if (data) {
            setPlanName(data.planName || '');
            setInstructionSet(data.instructionSet || '');
            setPatientId(data.patientId || data.patient?.id || '');
          }
        })
        .catch((err) => {
          console.error(err);
        });
    } else {
      setPlanName('');
      setInstructionSet('');
      setPatientId('');
    }
  }, [isOpen, planId, planToEdit]);

  // Load patients list for coach selection in create mode
  useEffect(() => {
    if (isOpen && !isEditing && (user?.domainRole === 'NEURO_COACH' || user?.domainRole === 'SYSTEM_ADMIN')) {
      researchService
        .getPatients()
        .then((res) => {
          const list = res?.data || res;
          if (Array.isArray(list)) {
            setPatients(list);
            if (list.length > 0 && !patientId) {
              setPatientId(list[0].id);
            }
          }
        })
        .catch(() => {});
    }
  }, [isOpen, isEditing, user]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!planName.trim()) {
      setErrorMsg('Plan name is required');
      return;
    }
    if (!instructionSet.trim()) {
      setErrorMsg('Clinical instruction set cannot be blank');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      if (isEditing) {
        const id = planId || planToEdit?.id;
        const res = await planService.updatePlan(id, planName.trim(), instructionSet.trim());
        const data = res?.data || res;
        dispatch(updatePlan({ id, planName: planName.trim(), instructionSet: instructionSet.trim(), ...(typeof data === 'object' ? data : {}) }));
        notify('InterventionPlan updated', 'success');
      } else {
        const coachId = user?.id || 1;
        const targetPid = Number(patientId) || 1;
        const res = await planService.createPlan(
          coachId,
          targetPid,
          planName.trim(),
          instructionSet.trim()
        );
        const data = res?.data || res;
        if (data) dispatch(addPlan(data));
        notify('InterventionPlan created', 'success');
      }

      if (onSaved) onSaved();
      if (onClose) onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save intervention plan';
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div className="flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <h3 className="modal-title">
              {isEditing ? 'Modify Intervention Plan' : 'Prescribe Clinical Intervention Plan'}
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
          {/* First field in Edit mode must be auto-focused */}
          {isEditing ? (
            <div className="form-group">
              <label>Intervention Protocol Name</label>
              <input
                ref={firstInputRef}
                type="text"
                placeholder="e.g. Circadian Realignment Protocol"
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                required
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label>Target Sleep Patient ID</label>
                {patients.length > 0 ? (
                  <select
                    ref={firstInputRef}
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    required
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName || p.name || p.email} (ID #{p.id})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    ref={firstInputRef}
                    type="number"
                    placeholder="Patient ID (e.g. 1)"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    required
                  />
                )}
              </div>

              <div className="form-group">
                <label>Intervention Protocol Name</label>
                <input
                  type="text"
                  placeholder="e.g. Circadian Realignment Protocol"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Instruction Set & Sleep Hygiene Directives</label>
            <textarea
              rows="6"
              placeholder="Provide structured sleep guidelines, relaxation routines, or environmental adjustments..."
              value={instructionSet}
              onChange={(e) => setInstructionSet(e.target.value)}
              required
            ></textarea>
            <span className="field-hint">Instructions are directly accessible to the assigned patient.</span>
          </div>

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              <Check className="w-4 h-4 mr-1 inline" />
              <span>{submitting ? 'Saving...' : isEditing ? 'Update Plan' : 'Issue Plan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PlanForm;
