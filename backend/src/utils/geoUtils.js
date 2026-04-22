const EARTH_RADIUS_KM = 6371;

const toRad = (deg) => (deg * Math.PI) / 180;

/**
 * Calculates the great-circle distance between two geographic coordinates
 * using the Haversine formula.
 */
const haversineDistance = (point1, point2) => {
  const lat1 = point1.lat;
  const lon1 = point1.lng ?? point1.long;
  const lat2 = point2.lat;
  const lon2 = point2.lng ?? point2.long;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = EARTH_RADIUS_KM * c;

  return Math.round(distance * 100) / 100;
};

module.exports = { haversineDistance };
