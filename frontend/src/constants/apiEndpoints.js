export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

export const REQUEST_TIMEOUT_MS = 15000;
export const AI_TIMEOUT_MS = 30000;

export const AUTH_ENDPOINTS = {
  LOGIN: '/api/login',
  LOGOUT: '/api/logout',
  ME: '/api/me',
};

export const EQUIPMENT_ENDPOINTS = {
  LIST: '/api/equipments',
  DETAIL: (id) => `/api/equipments/${id}`,
};

export const CATEGORY_ENDPOINTS = {
  LIST: '/api/categories',
};

export const BORROWING_ENDPOINTS = {
  LIST: '/api/borrowings',
  RETURNS: '/api/returns',
  MY_LIST: '/api/borrowings/my',
  DETAIL: (id) => `/api/borrowings/${id}`,
  UPDATE_STATUS: (id) => `/api/borrowings/${id}/status`,
  STATS: '/api/dashboard/stats',
};

export const RETURN_CONDITIONS = {
  BAIK: 'baik',
  RUSAK_RINGAN: 'rusak_ringan',
  RUSAK_BERAT: 'rusak_berat',
  HILANG: 'hilang',
};

export const RETURN_CONDITION_LABELS = {
  baik: 'Baik',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
  hilang: 'Hilang',
};

export const AI_ENDPOINTS = {
  RECOMMEND: '/api/ai/recommend',
};

export const USER_ROLES = {
  LABORAN: 'laboran',
  MAHASISWA: 'mahasiswa',
};

export const BORROWING_STATUSES = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  RETURNED: 'returned',
};
