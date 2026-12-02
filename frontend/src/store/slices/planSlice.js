import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import planService from '../../services/planService';

export const fetchPatientPlans = createAsyncThunk(
  'plans/fetchPatientPlans',
  async (patientId, { rejectWithValue, dispatch }) => {
    try {
      const response = await planService.getPatientPlans(patientId);
      const data = response?.data || response || [];
      const list = Array.isArray(data) ? data : [];
      dispatch(setPlans(list));
      return list;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchCoachPlans = createAsyncThunk(
  'plans/fetchCoachPlans',
  async (coachId, { rejectWithValue, dispatch }) => {
    try {
      const response = await planService.getCoachPlans(coachId);
      const data = response?.data || response || [];
      const list = Array.isArray(data) ? data : [];
      dispatch(setPlans(list));
      return list;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createInterventionPlan = createAsyncThunk(
  'plans/createPlan',
  async ({ coachId, patientId, planName, instructionSet }, { rejectWithValue, dispatch }) => {
    try {
      const response = await planService.createPlan(coachId, patientId, planName, instructionSet);
      const data = response?.data || response;
      if (data) dispatch(addPlan(data));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateInterventionPlan = createAsyncThunk(
  'plans/updatePlan',
  async ({ id, planName, instructionSet }, { rejectWithValue, dispatch }) => {
    try {
      const response = await planService.updatePlan(id, planName, instructionSet);
      const data = response?.data || response;
      dispatch(updatePlan({ id, planName, instructionSet, ...(typeof data === 'object' ? data : {}) }));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const changePlanStatus = createAsyncThunk(
  'plans/changeStatus',
  async ({ id, status }, { rejectWithValue, dispatch }) => {
    try {
      await planService.updatePlanStatus(id, status);
      dispatch(updatePlan({ id, status }));
      return { id, status };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const removePlan = createAsyncThunk(
  'plans/removePlan',
  async (id, { rejectWithValue, dispatch }) => {
    try {
      await planService.deletePlan(id);
      dispatch(deletePlan(id));
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const planSlice = createSlice({
  name: 'plans',
  initialState: {
    list: [],
    plans: [],
    selectedPlan: null,
    loading: false,
    error: null,
  },
  reducers: {
    setPlans(state, action) {
      const payload = action.payload || [];
      const list = Array.isArray(payload) ? payload : [];
      state.list = list;
      state.plans = list;
    },
    addPlan(state, action) {
      const item = action.payload;
      if (item) {
        state.list.unshift(item);
        state.plans.unshift(item);
      }
    },
    updatePlan(state, action) {
      const updated = action.payload;
      if (!updated || !updated.id) return;
      state.list = state.list.map((p) => (p.id === updated.id ? { ...p, ...updated } : p));
      state.plans = state.plans.map((p) => (p.id === updated.id ? { ...p, ...updated } : p));
    },
    deletePlan(state, action) {
      const id = action.payload;
      state.list = state.list.filter((p) => p.id !== id);
      state.plans = state.plans.filter((p) => p.id !== id);
    },
    setSelectedPlan(state, action) {
      state.selectedPlan = action.payload;
    },
    clearPlanError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Patient Plans
      .addCase(fetchPatientPlans.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatientPlans.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.plans = action.payload;
      })
      .addCase(fetchPatientPlans.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Coach Plans
      .addCase(fetchCoachPlans.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCoachPlans.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.plans = action.payload;
      })
      .addCase(fetchCoachPlans.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Plan
      .addCase(createInterventionPlan.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInterventionPlan.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createInterventionPlan.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setPlans,
  addPlan,
  updatePlan,
  deletePlan,
  setSelectedPlan,
  clearPlanError,
} = planSlice.actions;

export default planSlice.reducer;
