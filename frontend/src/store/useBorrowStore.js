import { create } from 'zustand';
import { USE_MOCK } from '../constants/apiEndpoints';
import { borrowingService } from '../services/borrowingService';
import { getErrorMessage } from '../utils/apiHelper';

export const useBorrowStore = create((set, get) => ({
  borrowings: [],
  stats: null,
  statusFilter: 'all',
  isLoading: false,
  isSubmitting: false,
  error: null,

  setStatusFilter: (statusFilter) => {
    set({ statusFilter });
  },

  fetchBorrowings: async () => {
    set({ isLoading: true, error: null });
    try {
      const nextBorrowings =
        USE_MOCK && get().borrowings.length > 0
          ? get().borrowings
          : await borrowingService.getAll();
      set({ borrowings: nextBorrowings, isLoading: false });
      return nextBorrowings;
    } catch (err) {
      const message = getErrorMessage(err, 'Gagal memuat daftar peminjaman.');
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  fetchStats: async () => {
    try {
      const stats = await borrowingService.getDashboardStats();
      set({ stats });
      return stats;
    } catch {
      return null;
    }
  },

  updateBorrowingStatus: async (id, payload) => {
    set({ isSubmitting: true, error: null });
    try {
      const updated = await borrowingService.updateStatus(id, payload);
      set((state) => ({
        borrowings: state.borrowings.map((item) =>
          item.id === id ? { ...item, ...updated } : item,
        ),
        isSubmitting: false,
      }));
      return updated;
    } catch (err) {
      set({
        isSubmitting: false,
        error: getErrorMessage(err, 'Gagal memperbarui status peminjaman.'),
      });
      throw err;
    }
  },
}));
