import axios from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../constants/apiEndpoints';

let tokenGetter = () => null;
let unauthorizedHandler = () => {};

export const configureApiAuth = ({ getToken, onUnauthorized }) => {
  if (typeof getToken === 'function') {
    tokenGetter = getToken;
  }
  if (typeof onUnauthorized === 'function') {
    unauthorizedHandler = onUnauthorized;
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = tokenGetter();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes('/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      unauthorizedHandler();
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  },
);

export default api;
