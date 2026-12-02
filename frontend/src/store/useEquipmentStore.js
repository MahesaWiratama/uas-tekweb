import { create } from 'zustand';
import { USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_CATEGORIES } from '../mocks/categories';
import { MOCK_EQUIPMENTS } from '../mocks/equipments';
import { getErrorMessage, simulateDelay } from '../utils/apiHelper';

export const useEquipmentStore = create((set, get) => ({
  equipments: [],
  categories: [],
  isLoading: false,
  isSubmitting: false,
  error: null,

  fetchEquipments: async () => {
    set({ isLoading: true, error: null });
    try {
      if (USE_MOCK) {
        await simulateDelay();
        const currentEquipments = get().equipments;
        const nextEquipments =
          currentEquipments.length > 0 ? currentEquipments : MOCK_EQUIPMENTS;
        set({
          equipments: nextEquipments,
          categories: MOCK_CATEGORIES,
          isLoading: false,
        });
        return nextEquipments;
      }
      throw new Error('Service API peralatan diaktifkan di Tahap 3.');
    } catch (err) {
      const message = getErrorMessage(err, 'Gagal memuat data peralatan.');
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  fetchCategories: async () => {
    if (USE_MOCK) {
      set({ categories: MOCK_CATEGORIES });
      return MOCK_CATEGORIES;
    }
    return [];
  },

  createEquipment: async (payload) => {
    set({ isSubmitting: true, error: null });
    try {
      if (USE_MOCK) {
        await simulateDelay(200);
        const category = get().categories.find(
          (item) => item.id === Number(payload.category_id),
        );
        const newEquipment = {
          id: Date.now(),
          unit_code: payload.unit_code,
          name: payload.name,
          category_id: Number(payload.category_id),
          category: category || { id: Number(payload.category_id), name: '-' },
          stock: Number(payload.stock),
          borrowed_count: 0,
          condition: payload.condition,
          photo_url: payload.photo_preview || null,
        };
        set((state) => ({
          equipments: [newEquipment, ...state.equipments],
          isSubmitting: false,
        }));
        return newEquipment;
      }
      throw new Error('Service API peralatan diaktifkan di Tahap 3.');
    } catch (err) {
      set({
        isSubmitting: false,
        error: getErrorMessage(err, 'Gagal menambah alat.'),
      });
      throw err;
    }
  },

  updateEquipment: async (id, payload) => {
    set({ isSubmitting: true, error: null });
    try {
      if (USE_MOCK) {
        await simulateDelay(200);
        const category = get().categories.find(
          (item) => item.id === Number(payload.category_id),
        );
        set((state) => ({
          equipments: state.equipments.map((item) =>
            item.id === id
              ? {
                  ...item,
                  unit_code: payload.unit_code,
                  name: payload.name,
                  category_id: Number(payload.category_id),
                  category: category || item.category,
                  stock: Number(payload.stock),
                  condition: payload.condition,
                  photo_url: payload.photo_preview ?? item.photo_url,
                }
              : item,
          ),
          isSubmitting: false,
        }));
        return true;
      }
      throw new Error('Service API peralatan diaktifkan di Tahap 3.');
    } catch (err) {
      set({
        isSubmitting: false,
        error: getErrorMessage(err, 'Gagal memperbarui alat.'),
      });
      throw err;
    }
  },

  deleteEquipment: async (id) => {
    set({ isSubmitting: true, error: null });
    try {
      if (USE_MOCK) {
        await simulateDelay(200);
        set((state) => ({
          equipments: state.equipments.filter((item) => item.id !== id),
          isSubmitting: false,
        }));
        return true;
      }
      throw new Error('Service API peralatan diaktifkan di Tahap 3.');
    } catch (err) {
      set({
        isSubmitting: false,
        error: getErrorMessage(err, 'Gagal menghapus alat.'),
      });
      throw err;
    }
  },
}));
