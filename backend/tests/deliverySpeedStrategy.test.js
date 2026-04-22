const { getDeliveryStrategy } = require('../src/utils/deliverySpeedStrategy');

describe('Standard Delivery Strategy', () => {
  const strategy = getDeliveryStrategy('standard');

  test('name is "standard"', () => {
    expect(strategy.name).toBe('standard');
  });

  test('total = Rs 10 base + base shipping charge', () => {
    const { totalCharge, breakdown } = strategy.apply(500, 10);
    expect(totalCharge).toBe(510);
    expect(breakdown.baseCourierCharge).toBe(10);
    expect(breakdown.shippingCharge).toBe(500);
    expect(breakdown.expressCharge).toBe(0);
  });

  test('handles zero shipping (very short distance)', () => {
    const { totalCharge } = strategy.apply(0, 1);
    expect(totalCharge).toBe(10);
  });
});

describe('Express Delivery Strategy', () => {
  const strategy = getDeliveryStrategy('express');

  test('name is "express"', () => {
    expect(strategy.name).toBe('express');
  });

  test('total = Rs 10 + Rs 1.2/kg + base shipping', () => {
    const { totalCharge, breakdown } = strategy.apply(500, 10);
    expect(totalCharge).toBe(522);
    expect(breakdown.baseCourierCharge).toBe(10);
    expect(breakdown.expressCharge).toBe(12);
    expect(breakdown.shippingCharge).toBe(500);
  });

  test('express charge rounds to 2 decimal places', () => {
    const { breakdown } = strategy.apply(100, 0.5);
    expect(breakdown.expressCharge).toBe(0.6);
  });
});

describe('getDeliveryStrategy - invalid speed', () => {
  test('throws for unknown speed', () => {
    expect(() => getDeliveryStrategy('overnight')).toThrow(
      /Unsupported delivery speed/
    );
  });

  test('throws for empty string', () => {
    expect(() => getDeliveryStrategy('')).toThrow();
  });

  test('is case insensitive (STANDARD)', () => {
    expect(() => getDeliveryStrategy('STANDARD')).not.toThrow();
  });
});
