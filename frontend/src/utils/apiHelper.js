export const simulateDelay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

export const getErrorMessage = (err, fallback = 'Terjadi kesalahan. Silakan coba lagi.') => {
  const validationErrors = err?.response?.data?.errors;
  if (validationErrors && typeof validationErrors === 'object') {
    const firstKey = Object.keys(validationErrors)[0];
    const firstMessage = validationErrors[firstKey]?.[0];
    if (firstMessage) {
      return firstMessage;
    }
  }
  return err?.response?.data?.message || err?.message || fallback;
};
