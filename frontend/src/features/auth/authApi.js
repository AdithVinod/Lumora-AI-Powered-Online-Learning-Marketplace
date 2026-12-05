import api from '../../api/axios';
import { setCredentials, clearCredentials } from './authSlice';

export const registerUser = (payload) => async (dispatch) => {
  const { data } = await api.post('/auth/register', payload);
  dispatch(setCredentials(data));
  return data;
};

export const loginUser = (credentials) => async (dispatch) => {
  const { data } = await api.post('/auth/login', credentials);
  dispatch(setCredentials(data));
  return data;
};

export const googleLogin = (credential, role) => async (dispatch) => {
  const { data } = await api.post('/auth/google', { credential, role });
  dispatch(setCredentials(data));
  return data;
};

export const logoutUser = () => async (dispatch) => {
  try {
    await api.post('/auth/logout');
  } finally {
    dispatch(clearCredentials());
  }
};

// Runs once on app load. The shared promise stops StrictMode's double-run
// from firing two refresh calls with the same cookie.
let restoring = null;
export const restoreSession = () => (dispatch) => {
  restoring ??= api
    .post('/auth/refresh')
    .then(({ data }) => dispatch(setCredentials(data)))
    .catch(() => dispatch(clearCredentials()))
    .finally(() => {
      restoring = null;
    });
  return restoring;
};