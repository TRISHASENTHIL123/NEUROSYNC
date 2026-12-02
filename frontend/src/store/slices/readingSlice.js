import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import readingService from '../../services/readingService';

export const fetchReadings = createAsyncThunk(
  'readings/fetchReadings',
  async (sessionId, { rejectWithValue, dispatch }) => {
    try {
      const response = await readingService.getSessionReadings(sessionId);
      const data = response?.data || response || [];
      const list = Array.isArray(data) ? data : [];
      dispatch(setReadings(list));
      return list;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const submitReading = createAsyncThunk(
  'readings/submitReading',
  async ({ sessionId, reading }, { rejectWithValue, dispatch }) => {
    try {
      const response = await readingService.addReading(sessionId, reading);
      const data = response?.data || response || { ...reading, recordedAt: new Date().toISOString() };
      dispatch(addReading(data));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const readingSlice = createSlice({
  name: 'readings',
  initialState: {
    list: [],
    readings: [],
    loading: false,
    error: null,
  },
  reducers: {
    setReadings(state, action) {
      const payload = action.payload || [];
      const list = Array.isArray(payload) ? payload : [];
      state.list = list;
      state.readings = list;
    },
    addReading(state, action) {
      const item = action.payload;
      if (item) {
        state.list.push(item);
        state.readings.push(item);
      }
    },
    clearReadings(state) {
      state.list = [];
      state.readings = [];
      state.error = null;
    },
    clearReadingError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReadings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReadings.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.readings = action.payload;
      })
      .addCase(fetchReadings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(submitReading.fulfilled, (state, action) => {
        // Reducer handles addReading via dispatch
      });
  },
});

export const { setReadings, addReading, clearReadings, clearReadingError } = readingSlice.actions;
export default readingSlice.reducer;
