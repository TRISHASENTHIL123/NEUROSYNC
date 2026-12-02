import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import sessionService from '../../services/sessionService';

export const fetchPatientSessions = createAsyncThunk(
  'sessions/fetchPatientSessions',
  async (patientId, { rejectWithValue, dispatch }) => {
    try {
      const response = await sessionService.getPatientSessions(patientId);
      const data = response?.data || response || [];
      const list = Array.isArray(data) ? data : [];
      dispatch(setSessions(list));
      return list;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const startSession = createAsyncThunk(
  'sessions/startSession',
  async ({ patientId, deviceId }, { rejectWithValue, dispatch }) => {
    try {
      const response = await sessionService.startSession(patientId, deviceId);
      const data = response?.data || response;
      if (data) dispatch(addSession(data));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const stopSession = createAsyncThunk(
  'sessions/stopSession',
  async (sessionId, { rejectWithValue, dispatch }) => {
    try {
      const response = await sessionService.stopSession(sessionId);
      const data = response?.data || response;
      if (data && data.id) dispatch(updateSession(data));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateSessionThunk = createAsyncThunk(
  'sessions/updateSessionThunk',
  async ({ sessionId, deviceId }, { rejectWithValue, dispatch }) => {
    try {
      const response = await sessionService.updateSession(sessionId, deviceId);
      const data = response?.data || response;
      dispatch(updateSession({ id: sessionId, deviceId, ...(typeof data === 'object' ? data : {}) }));
      return { sessionId, deviceId };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteSessionThunk = createAsyncThunk(
  'sessions/deleteSessionThunk',
  async (sessionId, { rejectWithValue, dispatch }) => {
    try {
      await sessionService.deleteSession(sessionId);
      dispatch(deleteSession(sessionId));
      return sessionId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchSessionAnalysis = createAsyncThunk(
  'sessions/fetchAnalysis',
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await sessionService.getAnalysis(sessionId);
      return response?.data || response;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const sessionSlice = createSlice({
  name: 'sessions',
  initialState: {
    list: [],
    sessions: [],
    currentSession: null,
    analysis: null,
    loading: false,
    error: null,
  },
  reducers: {
    setSessions(state, action) {
      const payload = action.payload || [];
      const list = Array.isArray(payload) ? payload : [];
      state.list = list;
      state.sessions = list;
    },
    addSession(state, action) {
      const item = action.payload;
      if (item) {
        state.list.unshift(item);
        state.sessions.unshift(item);
      }
    },
    updateSession(state, action) {
      const updated = action.payload;
      if (!updated) return;
      const id = updated.id || updated.sessionId;
      state.list = state.list.map((s) => (s.id === id ? { ...s, ...updated } : s));
      state.sessions = state.sessions.map((s) => (s.id === id ? { ...s, ...updated } : s));
    },
    deleteSession(state, action) {
      const id = action.payload;
      state.list = state.list.filter((s) => s.id !== id);
      state.sessions = state.sessions.filter((s) => s.id !== id);
    },
    setCurrentSession(state, action) {
      state.currentSession = action.payload;
    },
    clearAnalysis(state) {
      state.analysis = null;
    },
    clearSessionError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Sessions
      .addCase(fetchPatientSessions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPatientSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.sessions = action.payload;
      })
      .addCase(fetchPatientSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Start Session
      .addCase(startSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(startSession.fulfilled, (state, action) => {
        state.loading = false;
      })
      .addCase(startSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Stop Session
      .addCase(stopSession.fulfilled, (state, action) => {
        if (action.payload && action.payload.id) {
          const idx = state.list.findIndex((s) => s.id === action.payload.id);
          if (idx !== -1) {
            state.list[idx] = { ...state.list[idx], ...action.payload };
            state.sessions[idx] = { ...state.sessions[idx], ...action.payload };
          }
        }
      })
      // Analysis
      .addCase(fetchSessionAnalysis.fulfilled, (state, action) => {
        state.analysis = action.payload;
      });
  },
});

export const {
  setSessions,
  addSession,
  updateSession,
  deleteSession,
  setCurrentSession,
  clearAnalysis,
  clearSessionError,
} = sessionSlice.actions;

export default sessionSlice.reducer;
