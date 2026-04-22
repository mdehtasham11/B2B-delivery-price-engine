const { haversineDistance } = require('../src/utils/geoUtils');

describe('haversineDistance', () => {
  test('returns 0 for identical points', () => {
    const dist = haversineDistance({ lat: 12.99, lng: 77.59 }, { lat: 12.99, lng: 77.59 });
    expect(dist).toBe(0);
  });

  test('calculates known distance between Bengaluru and Mumbai (~840 km)', () => {
    const bengaluru = { lat: 12.9716, lng: 77.5946 };
    const mumbai    = { lat: 19.076,  lng: 72.8777 };
    const dist      = haversineDistance(bengaluru, mumbai);
    expect(dist).toBeGreaterThan(820);
    expect(dist).toBeLessThan(870);
  });

  test('supports lng/long mixed notation', () => {
    const p1 = { lat: 12.99999, lng:  37.923273 };
    const p2 = { lat: 11.99999, long: 27.923273 };
    const dist = haversineDistance(p1, p2);
    expect(dist).toBeGreaterThan(0);
  });

  test('returns a non-negative number', () => {
    const p1   = { lat: 11.232, lng: 23.445 };
    const p2   = { lat: 17.232, lng: 33.445 };
    const dist = haversineDistance(p1, p2);
    expect(dist).toBeGreaterThan(0);
    expect(typeof dist).toBe('number');
  });
});
