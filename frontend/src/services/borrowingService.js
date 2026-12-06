import { BORROWING_ENDPOINTS, USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_BORROWINGS } from '../mocks/borrowings';
import { simulateDelay } from '../utils/apiHelper';
import api from './api';

const normalizeBorrowing = (item) => ({
  ...item,
  borrower: item.borrower || {
    id: item.user?.id,
    name: item.user?.name || '-',
    nim: item.user?.nim_nip || '-',
    email: item.user?.email || '-',
  },
  equipment: item.equipment
    ? {
        ...item.equipment,
        unit_code: item.equipment.code_unit ?? item.equipment.unit_code,
      }
    : null,
  purpose: item.purpose || item.notes || '-',
  rejection_reason: item.rejection_reason ?? (item.status === 'rejected' ? item.notes : null),
});

export const borrowingService = {
  async getAll() {
    if (USE_MOCK) {
      await simulateDelay();
      return MOCK_BORROWINGS.map(normalizeBorrowing);
    }
    const response = await api.get(BORROWING_ENDPOINTS.LIST);
    const items = response.data?.data || [];
    return items.map(normalizeBorrowing);
  },

  async updateStatus(id, { status, rejection_reason = null }) {
    if (USE_MOCK) {
      await simulateDelay(200);
      return {
        id,
        status,
        rejection_reason: status === 'rejected' ? rejection_reason : null,
      };
    }

    const body = { status };
    if (status === 'rejected' && rejection_reason) {
      body.notes = rejection_reason;
    }
    const response = await api.patch(BORROWING_ENDPOINTS.UPDATE_STATUS(id), body);
    return normalizeBorrowing(response.data?.data || response.data);
  },

  async getDashboardStats() {
    if (USE_MOCK) {
      return null;
    }
    const response = await api.get(BORROWING_ENDPOINTS.STATS);
    return response.data?.data || null;
  },
};
