/**
 * Rules:
 *   ≥ 500 km  → Aeroplane  → 1 Rs / km / kg
 *   100–499 km → Truck      → 2 Rs / km / kg
 *   0–99 km   → Mini Van   → 3 Rs / km / kg
 */

class TransportStrategy {
  constructor(name, ratePerKmPerKg) {
    this.name = name;
    this.ratePerKmPerKg = ratePerKmPerKg;
  }
  calculate(distanceKm, weightKg) {
    return distanceKm * weightKg * this.ratePerKmPerKg;
  }
}

class AeroplaneStrategy extends TransportStrategy {
  constructor() {
    super('Aeroplane', 1);
  }
}

class TruckStrategy extends TransportStrategy {
  constructor() {
    super('Truck', 2);
  }
}

class MiniVanStrategy extends TransportStrategy {
  constructor() {
    super('MiniVan', 3);
  }
}

const getTransportStrategy = (distanceKm) => {
  if (distanceKm >= 500) return new AeroplaneStrategy();
  if (distanceKm >= 100) return new TruckStrategy();
  return new MiniVanStrategy();
};

module.exports = { getTransportStrategy, TransportStrategy };
