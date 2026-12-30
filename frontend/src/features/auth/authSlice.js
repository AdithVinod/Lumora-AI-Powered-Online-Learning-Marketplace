import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
  isAuthChecked: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, { payload }) {
      state.user = payload.user;
      state.token = payload.token;
      state.isAuthChecked = true;
    },
    clearCredentials(state) {
      state.user = null;
      state.token = null;
      state.isAuthChecked = true;
    },
    updateUser(state, { payload }) {
      state.user = payload;
    },
  },
});

export const { setCredentials, clearCredentials, updateUser } = authSlice.actions;
export default authSlice.reducer;