export interface PaymentSimulationInput {
  readonly carPriceBrl: number;
  readonly downPaymentBrl: number;
  readonly months: number;
  readonly financingMonthlyRatePct: number;
  readonly financingUpfrontFeePct: number;
  readonly consortiumAdminFeePct: number;
  readonly consortiumReserveFundPct: number;
  readonly consortiumAnnualReadjustmentPct: number;
  readonly savingsMonthlyYieldPct: number;
}

export interface PaymentSimulationResult {
  readonly cash: {
    readonly totalPaidBrl: number;
    readonly extraCostBrl: number;
    readonly monthsToSaveAtFinancingInstallment: number | null;
    readonly savingsYieldEarnedBrl: number;
  };
  readonly consortium: {
    readonly firstInstallmentBrl: number;
    readonly lastInstallmentBrl: number;
    readonly averageInstallmentBrl: number;
    readonly totalPaidBrl: number;
    readonly extraCostBrl: number;
    readonly extraCostPct: number;
    readonly carEquivalent: number;
  };
  readonly financing: {
    readonly financedAmountBrl: number;
    readonly monthlyInstallmentBrl: number;
    readonly totalPaidBrl: number;
    readonly extraCostBrl: number;
    readonly extraCostPct: number;
    readonly carEquivalent: number;
  };
  readonly savingsVsFinancingBrl: number;
  readonly savingsVsConsortiumBrl: number;
  readonly cheapestFinancedOption: 'CONSORTIUM' | 'FINANCING' | 'CASH';
}

export function simulatePaymentOptions(input: PaymentSimulationInput): PaymentSimulationResult {
  const carPrice = Math.max(0, input.carPriceBrl);
  const downPayment = Math.min(carPrice, Math.max(0, input.downPaymentBrl));
  const months = Math.max(1, Math.round(input.months));

  // 1. Financing (Tabela Price)
  const netToFinance = Math.max(0, carPrice - downPayment);
  const financedAmountBrl =
    netToFinance > 0 ? netToFinance * (1 + Math.max(0, input.financingUpfrontFeePct) / 100) : 0;

  let financingMonthlyInstallment = 0;
  let financingTotalPaid = carPrice;
  if (financedAmountBrl > 0) {
    const rate = Math.max(0, input.financingMonthlyRatePct) / 100;
    if (rate === 0) {
      financingMonthlyInstallment = financedAmountBrl / months;
    } else {
      const factor = Math.pow(1 + rate, months);
      financingMonthlyInstallment = (financedAmountBrl * (rate * factor)) / (factor - 1);
    }
    financingTotalPaid = downPayment + financingMonthlyInstallment * months;
  }

  const financingExtraCost = Math.max(0, financingTotalPaid - carPrice);
  const financingExtraCostPct = carPrice > 0 ? (financingExtraCost / carPrice) * 100 : 0;
  const financingCarEquivalent = carPrice > 0 ? financingTotalPaid / carPrice : 1;

  // 2. Consortium (admin fee + reserve fund + annual letter readjustment)
  const totalFeeMultiplier =
    1 + (Math.max(0, input.consortiumAdminFeePct) + Math.max(0, input.consortiumReserveFundPct)) / 100;
  const consortiumBaseTotal = carPrice * totalFeeMultiplier;
  const remainingBase = Math.max(0, consortiumBaseTotal - downPayment);
  const baseMonthlyInstallment = remainingBase / months;
  const annualReadj = Math.max(0, input.consortiumAnnualReadjustmentPct) / 100;

  let consortiumInstallmentsSum = 0;
  let firstInstallmentBrl = 0;
  let lastInstallmentBrl = 0;

  for (let m = 1; m <= months; m++) {
    const yearIndex = Math.floor((m - 1) / 12);
    const installment = baseMonthlyInstallment * Math.pow(1 + annualReadj, yearIndex);
    if (m === 1) {
      firstInstallmentBrl = installment;
    }
    if (m === months) {
      lastInstallmentBrl = installment;
    }
    consortiumInstallmentsSum += installment;
  }

  const consortiumTotalPaid =
    remainingBase > 0 ? downPayment + consortiumInstallmentsSum : Math.min(consortiumBaseTotal, downPayment);
  const consortiumExtraCost = Math.max(0, consortiumTotalPaid - carPrice);
  const consortiumExtraCostPct = carPrice > 0 ? (consortiumExtraCost / carPrice) * 100 : 0;
  const consortiumCarEquivalent = carPrice > 0 ? consortiumTotalPaid / carPrice : 1;
  const averageInstallmentBrl = consortiumInstallmentsSum / months;

  // 3. Cash (time needed to save using the same financing installment)
  let monthsToSave: number | null = null;
  let savingsYieldEarnedBrl = 0;
  if (downPayment >= carPrice) {
    monthsToSave = 0;
  } else if (financingMonthlyInstallment > 0) {
    const yieldRate = Math.max(0, input.savingsMonthlyYieldPct) / 100;
    let balance = downPayment;
    let totalContributed = downPayment;
    for (let m = 1; m <= 240; m++) {
      balance = balance * (1 + yieldRate) + financingMonthlyInstallment;
      totalContributed += financingMonthlyInstallment;
      if (balance >= carPrice) {
        monthsToSave = m;
        savingsYieldEarnedBrl = Math.max(0, balance - totalContributed);
        break;
      }
    }
  }

  const savingsVsFinancingBrl = financingExtraCost;
  const savingsVsConsortiumBrl = consortiumExtraCost;
  const cheapestFinancedOption =
    financedAmountBrl === 0
      ? 'CASH'
      : consortiumTotalPaid <= financingTotalPaid
        ? 'CONSORTIUM'
        : 'FINANCING';

  return {
    cash: {
      totalPaidBrl: carPrice,
      extraCostBrl: 0,
      monthsToSaveAtFinancingInstallment: monthsToSave,
      savingsYieldEarnedBrl,
    },
    consortium: {
      firstInstallmentBrl,
      lastInstallmentBrl,
      averageInstallmentBrl,
      totalPaidBrl: consortiumTotalPaid,
      extraCostBrl: consortiumExtraCost,
      extraCostPct: consortiumExtraCostPct,
      carEquivalent: consortiumCarEquivalent,
    },
    financing: {
      financedAmountBrl,
      monthlyInstallmentBrl: financingMonthlyInstallment,
      totalPaidBrl: financingTotalPaid,
      extraCostBrl: financingExtraCost,
      extraCostPct: financingExtraCostPct,
      carEquivalent: financingCarEquivalent,
    },
    savingsVsFinancingBrl,
    savingsVsConsortiumBrl,
    cheapestFinancedOption,
  };
}
