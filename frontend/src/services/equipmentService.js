import { CATEGORY_ENDPOINTS, EQUIPMENT_ENDPOINTS, USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_CATEGORIES } from '../mocks/categories';
import { MOCK_EQUIPMENTS } from '../mocks/equipments';
import { simulateDelay } from '../utils/apiHelper';
import { buildEquipmentFormData } from '../utils/fileHelper';
import api from './api';

const CONDITION_TO_BACKEND = {
  Baik: 'baik',
  'Perlu Kalibrasi': 'maintenance',
  'Rusak Ringan': 'rusak_ringan',
  'Rusak Berat': 'rusak_berat',
  baik: 'baik',
  maintenance: 'maintenance',
  rusak_ringan: 'rusak_ringan',
  rusak_berat: 'rusak_berat',
};

const normalizeEquipment = (item) => ({
  ...item,
  unit_code: item.code_unit ?? item.unit_code,
  photo_url: item.photo_url ?? item.photo_path ?? null,
  condition: CONDITION_TO_BACKEND[item.condition] || 'baik',
});

const buildJsonPayload = (payload) => ({
  category_id: Number(payload.category_id),
  code_unit: payload.unit_code.trim(),
  name: payload.name.trim(),
  stock: Number(payload.stock),
  condition: CONDITION_TO_BACKEND[payload.condition] || 'baik',
  photo_path: payload.photo_path ? String(payload.photo_path).trim() : null,
});

export const equipmentService = {
  async getCategories() {
    if (USE_MOCK) {
      return MOCK_CATEGORIES;
    }
    const response = await api.get(CATEGORY_ENDPOINTS.LIST);
    return response.data?.data || [];
  },

  async getAll() {
    if (USE_MOCK) {
      await simulateDelay();
      return MOCK_EQUIPMENTS.map(normalizeEquipment);
    }
    const response = await api.get(EQUIPMENT_ENDPOINTS.LIST, {
      params: { all: true },
    });
    const items = response.data?.data || [];
    return items.map(normalizeEquipment);
  },

  async getById(id) {
    if (USE_MOCK) {
      await simulateDelay(150);
      const found =
        MOCK_EQUIPMENTS.find((item) => String(item.id) === String(id)) || MOCK_EQUIPMENTS[0];
      return normalizeEquipment(found);
    }
    const response = await api.get(EQUIPMENT_ENDPOINTS.DETAIL(id));
    return normalizeEquipment(response.data?.data || response.data);
  },

  async create(payload) {
    if (USE_MOCK) {
      await simulateDelay(200);
      const category = MOCK_CATEGORIES.find((item) => item.id === Number(payload.category_id));
      return normalizeEquipment({
        id: Date.now(),
        code_unit: payload.unit_code.trim(),
        name: payload.name.trim(),
        category_id: Number(payload.category_id),
        category: category || { id: Number(payload.category_id), name: '-' },
        stock: Number(payload.stock),
        borrowed_count: 0,
        condition: payload.condition,
        photo_path: payload.photo_preview || null,
      });
    }

    const normalized = {
      ...payload,
      condition: CONDITION_TO_BACKEND[payload.condition] || 'baik',
    };
    const hasFile = payload.photo_file instanceof File;
    const body = hasFile ? buildEquipmentFormData(normalized) : buildJsonPayload(normalized);
    const response = await api.post(EQUIPMENT_ENDPOINTS.LIST, body);
    return normalizeEquipment(response.data?.data || response.data);
  },

  async update(id, payload) {
    if (USE_MOCK) {
      await simulateDelay(200);
      const category = MOCK_CATEGORIES.find((item) => item.id === Number(payload.category_id));
      return normalizeEquipment({
        id,
        code_unit: payload.unit_code.trim(),
        name: payload.name.trim(),
        category_id: Number(payload.category_id),
        category: category || { id: Number(payload.category_id), name: '-' },
        stock: Number(payload.stock),
        condition: payload.condition,
        photo_path: payload.photo_preview || null,
      });
    }

    const normalized = {
      ...payload,
      condition: CONDITION_TO_BACKEND[payload.condition] || 'baik',
    };
    const hasFile = payload.photo_file instanceof File;
    const response = hasFile
      ? await api.post(
          EQUIPMENT_ENDPOINTS.DETAIL(id),
          buildEquipmentFormData(normalized, { isUpdate: true }),
        )
      : await api.put(EQUIPMENT_ENDPOINTS.DETAIL(id), buildJsonPayload(normalized));
    return normalizeEquipment(response.data?.data || response.data);
  },

  async remove(id) {
    if (USE_MOCK) {
      await simulateDelay(200);
      return true;
    }
    await api.delete(EQUIPMENT_ENDPOINTS.DETAIL(id));
    return true;
  },
};
