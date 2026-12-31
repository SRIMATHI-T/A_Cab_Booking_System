/**
 * Format numeric amount as INR currency (e.g., ₹300, ₹1,250)
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
};

/**
 * Format date string into readable format (e.g., 29 Dec 2026)
 */
export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

/**
 * Format 24-hour time string (HH:mm) to 12-hour AM/PM format
 */
export const formatTime = (timeStr) => {
  if (!timeStr) return '—';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  if (Number.isNaN(hours)) return timeStr;
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
};

/**
 * Get today's date in YYYY-MM-DD format for date input min attribute
 */
export const getTodayDateInput = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Calculate estimated fare on frontend for live preview only (verified on backend)
 */
export const previewFare = (distance, pricePerKm) => {
  const d = Number(distance);
  const p = Number(pricePerKm);
  if (!Number.isFinite(d) || d <= 0 || !Number.isFinite(p) || p <= 0) {
    return 0;
  }
  return Number((d * p).toFixed(2));
};

/**
 * Fallback vehicle image map by vehicle type
 */
export const DEFAULT_VEHICLE_IMAGES = {
  Mini: '/images/mini.jpg',
  Sedan: '/images/sedan.jpg',
  SUV: '/images/suv.jpg',
  Luxury: '/images/luxury.jpg',
};

export const getVehicleImage = (image, vehicleType) => {
  if (image && image.trim()) return image;
  return DEFAULT_VEHICLE_IMAGES[vehicleType] || '/images/sedan.jpg';
};
