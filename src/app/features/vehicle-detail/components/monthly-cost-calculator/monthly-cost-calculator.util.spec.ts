import { describe, expect, it } from 'vitest';
import { calculateMonthlyCost } from './monthly-cost-calculator.util';

describe('calculateMonthlyCost', () => {
  const baseInput = {
    fipePriceBrl: 50000,
    vehicleYear: 2016,
    referenceYear: 2026,
    urbanKmL: 10,
    highwayKmL: 14,
    fuelType: 'FLEX' as const,
    maintenanceBasketBrl: 2800,
    maintenanceTier: 'LOW' as const,
    stateUf: 'SP',
    kmPerMonth: 1000,
    driveMix: 'MIXED' as const,
    fuelPricePerLiter: 6.0,
    insuranceProfile: 'STANDARD' as const,
    monthlyIncomeBrl: null,
  };

  it('charges IPVA in SP for a 2016 car and exempts a 2004 car (>= 20 years)', () => {
    const newer = calculateMonthlyCost(baseInput);
    expect(newer.isIpvaExempt).toBe(false);
    expect(newer.ipvaAnnualBrl).toBeCloseTo(2000, 1);
    expect(newer.licensingAnnualBrl).toBe(170);

    const older = calculateMonthlyCost({ ...baseInput, vehicleYear: 2004 });
    expect(older.isIpvaExempt).toBe(true);
    expect(older.ipvaAnnualBrl).toBe(0);
    expect(older.ipvaMonthlyBrl).toBeCloseTo(170 / 12, 2);
  });

  it('handles MG (no general age exemption) and RN (exempt at 10 years)', () => {
    const mgOld = calculateMonthlyCost({ ...baseInput, stateUf: 'MG', vehicleYear: 2000 });
    expect(mgOld.isIpvaExempt).toBe(false);
    expect(mgOld.ipvaAnnualBrl).toBeCloseTo(2000, 1);

    const rn10 = calculateMonthlyCost({ ...baseInput, stateUf: 'RN', vehicleYear: 2016 });
    expect(rn10.isIpvaExempt).toBe(true);
    expect(rn10.ipvaAnnualBrl).toBe(0);
  });

  it('computes harmonic-mean consumption, maintenance scaling, and affordability thresholds', () => {
    const res = calculateMonthlyCost({ ...baseInput, monthlyIncomeBrl: 12000 });
    // 1 / (0.6/10 + 0.4/14) = 11.29 km/L
    expect(res.effectiveKmL).toBeCloseTo(11.29, 1);
    expect(res.fuelMonthlyBrl).toBeCloseTo((1000 / res.effectiveKmL) * 6, 1);
    expect(res.maintenanceMonthlyBrl).toBe(130);
    expect(res.affordabilityStatus).toBe('COMFORTABLE');

    const tight = calculateMonthlyCost({ ...baseInput, monthlyIncomeBrl: 5000 });
    expect(tight.affordabilityStatus).toBe('ATTENTION');

    const heavy = calculateMonthlyCost({ ...baseInput, monthlyIncomeBrl: 3000 });
    expect(heavy.affordabilityStatus).toBe('HEAVY');

    const highTier = calculateMonthlyCost({ ...baseInput, maintenanceTier: 'HIGH' });
    expect(highTier.maintenanceMonthlyBrl).toBeGreaterThan(res.maintenanceMonthlyBrl);
  });
});
