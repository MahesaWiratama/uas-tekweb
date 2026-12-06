import { AI_ENDPOINTS, AI_TIMEOUT_MS, USE_MOCK } from '../constants/apiEndpoints';
import { getMockAiRecommendation } from '../mocks/aiRecommendation';
import { simulateDelay } from '../utils/apiHelper';
import api from './api';

export const aiService = {
  async recommendEquipments(moduleTitle, { timeoutMs = AI_TIMEOUT_MS } = {}) {
    if (USE_MOCK) {
      const normalized = moduleTitle.trim().toLowerCase();
      await simulateDelay(550);

      if (normalized.includes('timeout')) {
        throw new Error(
          'Permintaan ke layanan AI melewati batas waktu (timeout). Silakan coba lagi.',
        );
      }
      if (normalized.includes('error')) {
        throw new Error(
          'Layanan AI sedang mengalami gangguan sementara. Silakan coba beberapa saat lagi.',
        );
      }

      return getMockAiRecommendation(moduleTitle);
    }

    try {
      const response = await api.post(
        AI_ENDPOINTS.RECOMMEND,
        { module_title: moduleTitle.trim() },
        { timeout: timeoutMs },
      );
      return response.data?.data || response.data;
    } catch (err) {
      if (err?.response?.status === 404) {
        throw new Error('Endpoint AI (/api/ai/recommend) belum tersedia di backend.', {
          cause: err,
        });
      }
      throw err;
    }
  },
};
