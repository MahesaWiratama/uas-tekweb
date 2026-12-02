export const simulateDelay = (ms = 250) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export const getErrorMessage = (
  err,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
) => err?.response?.data?.message || err?.message || fallback;
