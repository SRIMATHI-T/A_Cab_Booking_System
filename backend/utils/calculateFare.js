/**
 * Calculate estimated cab fare based on distance and vehicle price per kilometre.
 * Formula: Estimated Fare = Distance × Price Per Km
 *
 * @param {number|string} distance - Journey distance in km
 * @param {number|string} pricePerKm - Vehicle rate per km in INR
 * @returns {number} Rounded fare amount
 */
const calculateFare = (distance, pricePerKm) => {
  const numericDistance = Number(distance);
  const numericPrice = Number(pricePerKm);

  if (!Number.isFinite(numericDistance) || numericDistance <= 0) {
    throw new Error('Distance must be a positive number');
  }

  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    throw new Error('Price per km must be a positive number');
  }

  return Number((numericDistance * numericPrice).toFixed(2));
};

module.exports = calculateFare;
