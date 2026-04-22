const { getTransportStrategy } = require('../src/utils/transportStrategy');

describe('getTransportStrategy', () => {
  test('selects Aeroplane for distance >= 500 km', () => {
    const strategy = getTransportStrategy(500);
    expect(strategy.name).toBe('Aeroplane');
    expect(strategy.ratePerKmPerKg).toBe(1);
  });

  test('selects Aeroplane for distance well above 500 km', () => {
    const strategy = getTransportStrategy(1200);
    expect(strategy.name).toBe('Aeroplane');
  });

  test('selects Truck for distance exactly 100 km', () => {
    const strategy = getTransportStrategy(100);
    expect(strategy.name).toBe('Truck');
    expect(strategy.ratePerKmPerKg).toBe(2);
  });

  test('selects Truck for distance of 499 km', () => {
    const strategy = getTransportStrategy(499);
    expect(strategy.name).toBe('Truck');
  });

  test('selects MiniVan for distance < 100 km', () => {
    const strategy = getTransportStrategy(50);
    expect(strategy.name).toBe('MiniVan');
    expect(strategy.ratePerKmPerKg).toBe(3);
  });

  test('selects MiniVan for distance of 0 km', () => {
    const strategy = getTransportStrategy(0);
    expect(strategy.name).toBe('MiniVan');
  });

  test('calculates correct charge for Aeroplane: 600km, 10kg → 6000 Rs', () => {
    const strategy = getTransportStrategy(600);
    expect(strategy.calculate(600, 10)).toBe(6000);
  });

  test('calculates correct charge for Truck: 200km, 5kg → 2000 Rs', () => {
    const strategy = getTransportStrategy(200);
    expect(strategy.calculate(200, 5)).toBe(2000);
  });

  test('calculates correct charge for MiniVan: 50km, 2kg → 300 Rs', () => {
    const strategy = getTransportStrategy(50);
    expect(strategy.calculate(50, 2)).toBe(300);
  });
});
