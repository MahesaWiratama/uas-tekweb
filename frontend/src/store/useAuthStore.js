import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_USERS } from '../mocks/auth';
import { configureApiAuth } from '../services/api';

const AUTH_STORAGE_KEY = 'lab-auth-storage';

const resolveMockUser = ({ email, role }) => {
  if (role && MOCK_USERS[role]) {
    return MOCK_USERS[role];
  }
  const normalizedEmail = (email || '').trim().toLowerCase();
  return (
    Object.values(MOCK_USERS).find(
      (account) => account.email.toLowerCase() === normalizedEmail,
    ) || MOCK_USERS.laboran
  );
};

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials = {}) => {
        set({ isLoading: true, error: null });
        try {
          if (USE_MOCK) {
            const matched = resolveMockUser(credentials);
            const user = {
              id: matched.id,
              name: matched.name,
              email: matched.email,
              role: matched.role,
            };
            set({
              user,
              token: matched.token,
              role: matched.role,
              isAuthenticated: true,
              isLoading: false,
              error: null,
            });
            return { user, token: matched.token };
          }
          throw new Error('Autentikasi API aktif di Tahap 3.');
        } catch (err) {
          const message = err?.message || 'Login gagal. Periksa kembali akun Anda.';
          set({ isLoading: false, error: message });
          throw err;
        }
      },

      logout: async () => {
        set({
          user: null,
          token: null,
          role: null,
          isAuthenticated: false,
          error: null,
        });
      },

      clearAuth: () => {
        set({
          user: null,
          token: null,
          role: null,
          isAuthenticated: false,
          error: null,
        });
      },
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);

configureApiAuth({
  getToken: () => useAuthStore.getState().token,
  onUnauthorized: () => useAuthStore.getState().clearAuth(),
});
