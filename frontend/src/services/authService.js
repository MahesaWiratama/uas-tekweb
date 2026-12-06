import { AUTH_ENDPOINTS, USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_USERS } from '../mocks/auth';
import { simulateDelay } from '../utils/apiHelper';
import api from './api';

const resolveMockUser = ({ email, password, role }) => {
  if (role && MOCK_USERS[role]) {
    return MOCK_USERS[role];
  }
  const normalizedEmail = (email || '').trim().toLowerCase();
  const matched = Object.values(MOCK_USERS).find(
    (account) => account.email.toLowerCase() === normalizedEmail,
  );
  if (!matched || (password && password.length < 4)) {
    throw new Error('Email atau kata sandi tidak valid.');
  }
  return matched;
};

export const authService = {
  async login(credentials = {}) {
    if (USE_MOCK) {
      await simulateDelay(200);
      const matched = resolveMockUser(credentials);
      return {
        user: {
          id: matched.id,
          name: matched.name,
          email: matched.email,
          role: matched.role,
        },
        token: matched.token,
      };
    }

    const response = await api.post(AUTH_ENDPOINTS.LOGIN, {
      email: credentials.email?.trim(),
      password: credentials.password,
    });
    const payload = response.data?.data || response.data;
    return {
      user: payload.user,
      token: payload.access_token || payload.token,
    };
  },

  async logout() {
    if (USE_MOCK) {
      return;
    }
    await api.post(AUTH_ENDPOINTS.LOGOUT);
  },
};
