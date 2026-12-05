import axios from 'axios';
import { setCredentials, clearCredentials } from '../features/auth/authSlice';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // send the httpOnly refresh cookie
});

let store;
export const injectStore = (s) => {
  store = s;
};

// Attach the access token to every request
api.interceptors.request.use((config) => {
  const token = store?.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On an expired access token: refresh once, then replay the request
let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const code = error.response?.data?.code;

    if (error.response?.status === 401 && code === 'TOKEN_EXPIRED' && !original._retry) {
      original._retry = true;
      try {
        refreshPromise ??= api
          .post('/auth/refresh')
          .finally(() => {
            refreshPromise = null;
          });
        const { data } = await refreshPromise;
        store.dispatch(setCredentials(data));
        original.headers.Authorization = `Bearer ${data.token}`;
        return api(original);
      } catch (refreshError) {
        store.dispatch(clearCredentials());
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;