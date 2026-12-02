import { create } from 'zustand';
import { USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_BORROWINGS } from '../mocks/borrowings';
import { getErrorMessage, simulateDelay } from '../utils/apiHelper';

export const useBorrowStore = create((set, get) => ({
  borrowings: [],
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
      if (USE_MOCK) {
        await simulateDelay();
        const current = get().borrowings;
        const nextBorrowings = current.length > 0 ? current : MOCK_BORROWINGS;
        set({ borrowings: nextBorrowings, isLoading: false });
        return nextBorrowings;
      }
      throw new Error('Service API peminjaman diaktifkan di Tahap 3.');
    } catch (err) {
      const message = getErrorMessage(err, 'Gagal memuat daftar peminjaman.');
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  updateBorrowingStatus: async (id, { status, rejection_reason = null }) => {
    set({ isSubmitting: true, error: null });
    try {
      if (USE_MOCK) {
        await simulateDelay(200);
        set((state) => ({
          borrowings: state.borrowings.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status,
                  rejection_reason: status === 'rejected' ? rejection_reason : null,
                }
              : item,
          ),
          isSubmitting: false,
        }));
        return true;
      }
      throw new Error('Service API peminjaman diaktifkan di Tahap 3.');
    } catch (err) {
      set({
        isSubmitting: false,
        error: getErrorMessage(err, 'Gagal memperbarui status peminjaman.'),
      });
      throw err;
    }
  },
}));
