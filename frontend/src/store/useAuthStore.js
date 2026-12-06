import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { configureApiAuth } from '../services/api';
import { authService } from '../services/authService';
import { getErrorMessage } from '../utils/apiHelper';

const AUTH_STORAGE_KEY = 'lab-auth-storage';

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
          const { user, token } = await authService.login(credentials);
          set({
            user,
            token,
            role: user?.role || null,
            isAuthenticated: Boolean(token && user),
            isLoading: false,
            error: null,
          });
          return { user, token };
        } catch (err) {
          const message = getErrorMessage(
            err,
            'Login gagal. Periksa kembali email dan kata sandi Anda.',
          );
          set({ isLoading: false, error: message });
          throw err;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch {
          // Abaikan error server saat logout agar sesi lokal tetap bersih
        } finally {
          set({
            user: null,
            token: null,
            role: null,
            isAuthenticated: false,
            error: null,
          });
        }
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
