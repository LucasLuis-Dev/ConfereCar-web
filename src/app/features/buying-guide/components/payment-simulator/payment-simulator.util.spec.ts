import { describe, expect, it } from 'vitest';
import { simulatePaymentOptions } from './payment-simulator.util';

describe('simulatePaymentOptions', () => {
  it('computes Price financing, consortium readjustment, and cash savings timeline', () => {
    const res = simulatePaymentOptions({
      carPriceBrl: 45000,
      downPaymentBrl: 10000,
      months: 48,
      financingMonthlyRatePct: 1.89,
      financingUpfrontFeePct: 3,
      consortiumAdminFeePct: 16,
      consortiumReserveFundPct: 2,
      consortiumAnnualReadjustmentPct: 5,
      savingsMonthlyYieldPct: 0.85,
    });

    expect(res.financing.financedAmountBrl).toBeCloseTo(36050, 1);
    expect(res.financing.monthlyInstallmentBrl).toBeGreaterThan(1000);
    expect(res.financing.totalPaidBrl).toBeGreaterThan(45000);
    expect(res.financing.carEquivalent).toBeGreaterThan(1.3);

    expect(res.consortium.lastInstallmentBrl).toBeGreaterThan(res.consortium.firstInstallmentBrl);
    expect(res.consortium.totalPaidBrl).toBeGreaterThan(45000);
    expect(res.cheapestFinancedOption).toBe('CONSORTIUM');

    expect(res.cash.monthsToSaveAtFinancingInstallment).not.toBeNull();
    expect(res.cash.monthsToSaveAtFinancingInstallment!).toBeLessThan(48);
    expect(res.cash.savingsYieldEarnedBrl).toBeGreaterThan(0);
  });

  it('handles 100% down payment cleanly with zero extra cost', () => {
    const res = simulatePaymentOptions({
      carPriceBrl: 30000,
      downPaymentBrl: 30000,
      months: 36,
      financingMonthlyRatePct: 1.89,
      financingUpfrontFeePct: 3,
      consortiumAdminFeePct: 16,
      consortiumReserveFundPct: 2,
      consortiumAnnualReadjustmentPct: 5,
      savingsMonthlyYieldPct: 0.85,
    });

    expect(res.financing.extraCostBrl).toBe(0);
    expect(res.financing.monthlyInstallmentBrl).toBe(0);
    expect(res.cash.monthsToSaveAtFinancingInstallment).toBe(0);
  });
});
