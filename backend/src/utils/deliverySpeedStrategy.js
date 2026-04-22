/**
 * Standard: Rs 10 base + shipping charge
 * Express : Rs 10 base + Rs 1.2/kg extra + shipping charge
 */

const STANDARD_BASE_CHARGE = 10;
const EXPRESS_BASE_CHARGE  = 10;
const EXPRESS_PER_KG_EXTRA = 1.2;

const DELIVERY_SPEEDS = Object.freeze({
  STANDARD: 'standard',
  EXPRESS:  'express',
});

class StandardDeliveryStrategy {
  get name() { return DELIVERY_SPEEDS.STANDARD; }
  apply(baseShippingCharge, _weightKg) {
    const totalCharge = STANDARD_BASE_CHARGE + baseShippingCharge;
    return {
      totalCharge: Math.round(totalCharge * 100) / 100,
      breakdown: {
        baseCourierCharge: STANDARD_BASE_CHARGE,
        shippingCharge: Math.round(baseShippingCharge * 100) / 100,
        expressCharge: 0,
      },
    };
  }
}

class ExpressDeliveryStrategy {
  get name() { return DELIVERY_SPEEDS.EXPRESS; }
  apply(baseShippingCharge, weightKg) {
    const expressCharge = EXPRESS_PER_KG_EXTRA * weightKg;
    const totalCharge   = EXPRESS_BASE_CHARGE + expressCharge + baseShippingCharge;
    return {
      totalCharge: Math.round(totalCharge * 100) / 100,
      breakdown: {
        baseCourierCharge: EXPRESS_BASE_CHARGE,
        shippingCharge: Math.round(baseShippingCharge * 100) / 100,
        expressCharge: Math.round(expressCharge * 100) / 100,
      },
    };
  }
}

const getDeliveryStrategy = (speed) => {
  switch ((speed || '').toLowerCase()) {
    case DELIVERY_SPEEDS.STANDARD: return new StandardDeliveryStrategy();
    case DELIVERY_SPEEDS.EXPRESS:  return new ExpressDeliveryStrategy();
    default:
      throw new Error(
        `Unsupported delivery speed: "${speed}". Allowed values: standard, express`
      );
  }
};

module.exports = { getDeliveryStrategy, DELIVERY_SPEEDS };
