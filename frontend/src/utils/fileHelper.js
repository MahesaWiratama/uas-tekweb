import { API_BASE_URL } from '../constants/apiEndpoints';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_RETURN_ATTACHMENT_TYPES = [...ALLOWED_IMAGE_TYPES, 'application/pdf'];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;
const MAX_RETURN_ATTACHMENT_BYTES = 4 * 1024 * 1024;

export const validateImageFile = (file) => {
  if (!file) {
    return { isValid: true, error: null };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: 'Format foto harus JPG, PNG, atau WEBP.',
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      isValid: false,
      error: 'Ukuran foto maksimal 2 MB.',
    };
  }

  return { isValid: true, error: null };
};

export const isPdfFile = (filePath) => {
  if (!filePath || typeof filePath !== 'string') {
    return false;
  }
  return filePath.toLowerCase().split('?')[0].endsWith('.pdf');
};

export const resolveFileUrl = (filePath) => {
  if (!filePath) {
    return null;
  }
  if (
    filePath.startsWith('http://') ||
    filePath.startsWith('https://') ||
    filePath.startsWith('blob:') ||
    filePath.startsWith('data:')
  ) {
    return filePath;
  }
  const normalizedBase = API_BASE_URL.replace(/\/+$/, '');
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  return `${normalizedBase}${normalizedPath}`;
};

export const buildEquipmentFormData = (payload, { isUpdate = false } = {}) => {
  const formData = new FormData();
  formData.append('code_unit', payload.unit_code.trim());
  formData.append('name', payload.name.trim());
  formData.append('category_id', String(payload.category_id));
  formData.append('stock', String(payload.stock));
  formData.append('condition', payload.condition);

  if (payload.photo_file instanceof File) {
    formData.append('photo', payload.photo_file);
  }
  if (isUpdate) {
    formData.append('_method', 'PUT');
  }

  return formData;
};

export const validateReturnAttachmentFile = (file) => {
  if (!file) {
    return { isValid: true, error: null };
  }

  if (!ALLOWED_RETURN_ATTACHMENT_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: 'Lampiran kondisi barang harus berupa JPG, PNG, WEBP, atau PDF.',
    };
  }

  if (file.size > MAX_RETURN_ATTACHMENT_BYTES) {
    return {
      isValid: false,
      error: 'Ukuran lampiran maksimal 4 MB.',
    };
  }

  return { isValid: true, error: null };
};

export const buildReturnStatusFormData = ({
  returned_quantity,
  return_condition,
  return_notes,
  return_attachment,
}) => {
  const formData = new FormData();
  formData.append('status', 'returned');

  if (returned_quantity !== undefined && returned_quantity !== null) {
    formData.append('returned_quantity', String(returned_quantity));
  }
  if (return_condition) {
    formData.append('return_condition', return_condition);
  }
  if (return_notes !== undefined && return_notes !== null && String(return_notes).trim()) {
    formData.append('return_notes', String(return_notes).trim());
  }
  if (return_attachment instanceof File) {
    formData.append('return_attachment', return_attachment);
  }

  return formData;
};

export const validateEquipmentForm = (values) => {
  if (!values.unit_code?.trim() || !values.name?.trim()) {
    return 'Kode unit dan nama alat wajib diisi.';
  }
  if (!values.category_id) {
    return 'Silakan pilih kategori alat.';
  }
  if (Number(values.stock) < 0 || Number.isNaN(Number(values.stock))) {
    return 'Stok alat tidak boleh kurang dari 0.';
  }
  return null;
};
