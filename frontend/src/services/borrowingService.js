import { BORROWING_ENDPOINTS, USE_MOCK } from '../constants/apiEndpoints';
import { MOCK_BORROWINGS } from '../mocks/borrowings';
import { simulateDelay } from '../utils/apiHelper';
import { buildReturnStatusFormData } from '../utils/fileHelper';
import api from './api';

const normalizeBorrowing = (item) => {
  const borrowedQty = Number(item.borrowed_quantity ?? item.quantity ?? 0);
  const returnedQty =
    item.returned_quantity !== null && item.returned_quantity !== undefined
      ? Number(item.returned_quantity)
      : item.status === 'returned'
        ? borrowedQty
        : null;
  const missingQty = Number(
    item.missing_quantity ?? (returnedQty !== null ? Math.max(0, borrowedQty - returnedQty) : 0),
  );

  return {
    ...item,
    quantity: borrowedQty,
    borrowed_quantity: borrowedQty,
    returned_quantity: returnedQty,
    missing_quantity: missingQty,
    has_missing_items: Boolean(item.has_missing_items ?? missingQty > 0),
    return_status:
      item.return_status ??
      (item.status === 'returned' ? (missingQty > 0 ? 'kurang' : 'lengkap') : null),
    return_condition: item.return_condition || null,
    return_notes: item.return_notes || null,
    return_attachment_path: item.return_attachment_path || null,
    return_attachment_url: item.return_attachment_url || item.return_attachment_path || null,
    returned_at: item.returned_at || null,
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
  };
};

export const borrowingService = {
  async getAll() {
    if (USE_MOCK) {
      await simulateDelay();
      return MOCK_BORROWINGS.map(normalizeBorrowing);
    }
    const response = await api.get(BORROWING_ENDPOINTS.LIST, {
      params: { all: true },
    });
    const items = response.data?.data || [];
    return items.map(normalizeBorrowing);
  },

  async getMyBorrowings() {
    if (USE_MOCK) {
      await simulateDelay();
      return MOCK_BORROWINGS.slice(0, 2).map(normalizeBorrowing);
    }
    const response = await api.get(BORROWING_ENDPOINTS.MY_LIST);
    const items = response.data?.data || [];
    return items.map(normalizeBorrowing);
  },

  async create(payload) {
    if (USE_MOCK) {
      await simulateDelay(250);
      return normalizeBorrowing({
        id: Date.now(),
        equipment_id: Number(payload.equipment_id),
        quantity: Number(payload.quantity || 1),
        borrow_date: payload.borrow_date,
        return_date: payload.return_date,
        status: 'pending',
        notes: payload.notes || null,
        permit_file_path: payload.permit_file_path || null,
      });
    }
    const response = await api.post(BORROWING_ENDPOINTS.LIST, {
      equipment_id: Number(payload.equipment_id),
      quantity: Number(payload.quantity || 1),
      borrow_date: payload.borrow_date,
      return_date: payload.return_date,
      notes: payload.notes?.trim() || null,
      permit_file_path: payload.permit_file_path || null,
    });
    return normalizeBorrowing(response.data?.data || response.data);
  },

  async getReturns(params = {}) {
    if (USE_MOCK) {
      await simulateDelay();
      const returnedItems = MOCK_BORROWINGS.filter((item) => item.status === 'returned').map(
        normalizeBorrowing,
      );
      return {
        items: returnedItems,
        summary: {
          total_returned_transactions: returnedItems.length,
          shortage_transactions: returnedItems.filter((item) => item.missing_quantity > 0).length,
          total_missing_units: returnedItems.reduce(
            (sum, item) => sum + (item.missing_quantity || 0),
            0,
          ),
        },
      };
    }

    const response = await api.get(BORROWING_ENDPOINTS.RETURNS, {
      params: { all: true, ...params },
    });
    const items = (response.data?.data || []).map(normalizeBorrowing);
    return {
      items,
      summary: response.data?.summary || {
        total_returned_transactions: items.length,
        shortage_transactions: items.filter((item) => item.missing_quantity > 0).length,
        total_missing_units: items.reduce((sum, item) => sum + (item.missing_quantity || 0), 0),
      },
    };
  },

  async updateStatus(
    id,
    {
      status,
      rejection_reason = null,
      returned_quantity,
      return_condition,
      return_notes,
      return_attachment,
    },
  ) {
    if (USE_MOCK) {
      await simulateDelay(200);
      const mockAttachmentUrl =
        status === 'returned' && return_attachment instanceof File
          ? URL.createObjectURL(return_attachment)
          : null;
      return {
        id,
        status,
        rejection_reason: status === 'rejected' ? rejection_reason : null,
        returned_quantity: status === 'returned' ? Number(returned_quantity ?? 1) : null,
        return_condition: status === 'returned' ? return_condition || 'baik' : null,
        return_notes: status === 'returned' ? return_notes || null : null,
        return_attachment_path: mockAttachmentUrl,
        return_attachment_url: mockAttachmentUrl,
      };
    }

    if (status === 'returned' && return_attachment instanceof File) {
      const formData = buildReturnStatusFormData({
        returned_quantity,
        return_condition,
        return_notes,
        return_attachment,
      });
      const response = await api.post(BORROWING_ENDPOINTS.UPDATE_STATUS(id), formData);
      return normalizeBorrowing(response.data?.data || response.data);
    }

    const body = { status };
    if (status === 'rejected' && rejection_reason) {
      body.notes = rejection_reason;
    }
    if (status === 'returned') {
      if (returned_quantity !== undefined && returned_quantity !== null) {
        body.returned_quantity = Number(returned_quantity);
      }
      if (return_condition) {
        body.return_condition = return_condition;
      }
      if (return_notes !== undefined && return_notes !== null && String(return_notes).trim()) {
        body.return_notes = String(return_notes).trim();
      }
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
