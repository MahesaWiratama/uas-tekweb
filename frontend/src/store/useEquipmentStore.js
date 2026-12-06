import { create } from 'zustand';
import { USE_MOCK } from '../constants/apiEndpoints';
import { equipmentService } from '../services/equipmentService';
import { getErrorMessage } from '../utils/apiHelper';

export const useEquipmentStore = create((set, get) => ({
  equipments: [],
  categories: [],
  isLoading: false,
  isSubmitting: false,
  error: null,

  fetchEquipments: async () => {
    set({ isLoading: true, error: null });
    try {
      const [categories, loadedEquipments] = await Promise.all([
        equipmentService.getCategories(),
        USE_MOCK && get().equipments.length > 0
          ? Promise.resolve(get().equipments)
          : equipmentService.getAll(),
      ]);
      set({
        equipments: loadedEquipments,
        categories,
        isLoading: false,
      });
      return loadedEquipments;
    } catch (err) {
      const message = getErrorMessage(err, 'Gagal memuat data peralatan.');
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  fetchCategories: async () => {
    try {
      const categories = await equipmentService.getCategories();
      set({ categories });
      return categories;
    } catch (err) {
      set({ error: getErrorMessage(err, 'Gagal memuat kategori.') });
      return [];
    }
  },

  createEquipment: async (payload) => {
    set({ isSubmitting: true, error: null });
    try {
      const created = await equipmentService.create(payload);
      set((state) => ({
        equipments: [created, ...state.equipments],
        isSubmitting: false,
      }));
      return created;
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
      const updated = await equipmentService.update(id, payload);
      set((state) => ({
        equipments: state.equipments.map((item) =>
          item.id === id ? { ...item, ...updated } : item,
        ),
        isSubmitting: false,
      }));
      return updated;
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
      await equipmentService.remove(id);
      set((state) => ({
        equipments: state.equipments.filter((item) => item.id !== id),
        isSubmitting: false,
      }));
      return true;
    } catch (err) {
      set({
        isSubmitting: false,
        error: getErrorMessage(err, 'Gagal menghapus alat.'),
      });
      throw err;
    }
  },
}));
