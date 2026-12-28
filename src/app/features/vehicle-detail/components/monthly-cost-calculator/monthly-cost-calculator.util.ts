import { FuelType, MaintenanceTier } from '../../../../shared/models/vehicle-enums.model';

export interface StateIpvaRule {
  readonly uf: string;
  readonly name: string;
  readonly ratePercent: number;
  readonly exemptAgeYears: number | null;
}

export const BRAZIL_IPVA_RULES: readonly StateIpvaRule[] = [
  { uf: 'AC', name: 'Acre', ratePercent: 2.0, exemptAgeYears: 20 },
  { uf: 'AL', name: 'Alagoas', ratePercent: 3.0, exemptAgeYears: 15 },
  { uf: 'AM', name: 'Amazonas', ratePercent: 3.0, exemptAgeYears: 15 },
  { uf: 'AP', name: 'Amapá', ratePercent: 3.0, exemptAgeYears: 10 },
  { uf: 'BA', name: 'Bahia', ratePercent: 2.5, exemptAgeYears: 15 },
  { uf: 'CE', name: 'Ceará', ratePercent: 3.0, exemptAgeYears: 15 },
  { uf: 'DF', name: 'Distrito Federal', ratePercent: 3.5, exemptAgeYears: 15 },
  { uf: 'ES', name: 'Espírito Santo', ratePercent: 2.0, exemptAgeYears: 15 },
  { uf: 'GO', name: 'Goiás', ratePercent: 3.75, exemptAgeYears: 15 },
  { uf: 'MA', name: 'Maranhão', ratePercent: 2.5, exemptAgeYears: 15 },
  { uf: 'MG', name: 'Minas Gerais', ratePercent: 4.0, exemptAgeYears: null },
  { uf: 'MS', name: 'Mato Grosso do Sul', ratePercent: 3.0, exemptAgeYears: 15 },
  { uf: 'MT', name: 'Mato Grosso', ratePercent: 3.0, exemptAgeYears: 18 },
  { uf: 'PA', name: 'Pará', ratePercent: 2.5, exemptAgeYears: 15 },
  { uf: 'PB', name: 'Paraíba', ratePercent: 2.5, exemptAgeYears: 15 },
  { uf: 'PE', name: 'Pernambuco', ratePercent: 2.4, exemptAgeYears: null },
  { uf: 'PI', name: 'Piauí', ratePercent: 2.5, exemptAgeYears: 15 },
  { uf: 'PR', name: 'Paraná', ratePercent: 3.5, exemptAgeYears: 20 },
  { uf: 'RJ', name: 'Rio de Janeiro', ratePercent: 4.0, exemptAgeYears: 15 },
  { uf: 'RN', name: 'Rio Grande do Norte', ratePercent: 3.0, exemptAgeYears: 10 },
  { uf: 'RO', name: 'Rondônia', ratePercent: 3.0, exemptAgeYears: 15 },
  { uf: 'RR', name: 'Roraima', ratePercent: 3.0, exemptAgeYears: 10 },
  { uf: 'RS', name: 'Rio Grande do Sul', ratePercent: 3.0, exemptAgeYears: 20 },
  { uf: 'SC', name: 'Santa Catarina', ratePercent: 2.0, exemptAgeYears: 30 },
  { uf: 'SE', name: 'Sergipe', ratePercent: 2.5, exemptAgeYears: 15 },
  { uf: 'SP', name: 'São Paulo', ratePercent: 4.0, exemptAgeYears: 20 },
  { uf: 'TO', name: 'Tocantins', ratePercent: 2.0, exemptAgeYears: 30 },
];

export type DriveMix = 'URBAN' | 'MIXED' | 'HIGHWAY';
export type InsuranceProfile = 'BASIC' | 'STANDARD' | 'YOUNG';
export type AffordabilityStatus = 'COMFORTABLE' | 'ATTENTION' | 'HEAVY';

export const DRIVE_MIX_OPTIONS: readonly {
  readonly id: DriveMix;
  readonly label: string;
  readonly urbanShare: number;
  readonly highwayShare: number;
}[] = [
  { id: 'URBAN', label: 'Mais cidade', urbanShare: 0.8, highwayShare: 0.2 },
  { id: 'MIXED', label: 'Misto', urbanShare: 0.6, highwayShare: 0.4 },
  { id: 'HIGHWAY', label: 'Mais estrada', urbanShare: 0.25, highwayShare: 0.75 },
];

export const INSURANCE_PROFILE_OPTIONS: readonly {
  readonly id: InsuranceProfile;
  readonly label: string;
  readonly rate: number;
  readonly minAnnualBrl: number;
}[] = [
  { id: 'BASIC', label: 'Básico / proteção', rate: 0.022, minAnnualBrl: 1100 },
  { id: 'STANDARD', label: 'Padrão', rate: 0.048, minAnnualBrl: 1800 },
  { id: 'YOUNG', label: 'Jovem / 1º carro', rate: 0.072, minAnnualBrl: 2500 },
];

export interface MonthlyCostInput {
  readonly fipePriceBrl: number;
  readonly vehicleYear: number;
  readonly referenceYear?: number;
  readonly urbanKmL: number | null;
  readonly highwayKmL: number | null;
  readonly fuelType: FuelType | null;
  readonly maintenanceBasketBrl: number | null;
  readonly maintenanceTier: MaintenanceTier;
  readonly stateUf: string;
  readonly kmPerMonth: number;
  readonly driveMix: DriveMix;
  readonly fuelPricePerLiter: number;
  readonly insuranceProfile: InsuranceProfile;
  readonly monthlyIncomeBrl: number | null;
}

export interface MonthlyCostBreakdown {
  readonly monthlyTotalBrl: number;
  readonly annualTotalBrl: number;
  readonly costPerKmBrl: number;
  readonly fuelMonthlyBrl: number;
  readonly litersPerMonth: number;
  readonly effectiveKmL: number;
  readonly ipvaMonthlyBrl: number;
  readonly ipvaAnnualBrl: number;
  readonly licensingAnnualBrl: number;
  readonly isIpvaExempt: boolean;
  readonly ipvaRatePercent: number;
  readonly exemptAgeYears: number | null;
  readonly maintenanceMonthlyBrl: number;
  readonly insuranceMonthlyBrl: number;
  readonly insuranceAnnualBrl: number;
  readonly shares: {
    readonly fuelPct: number;
    readonly ipvaPct: number;
    readonly maintenancePct: number;
    readonly insurancePct: number;
  };
  readonly incomeRatioPct: number | null;
  readonly affordabilityStatus: AffordabilityStatus | null;
}

const DEFAULT_LICENSING_ANNUAL_BRL = 170;
const DEFAULT_URBAN_KML = 10.5;
const DEFAULT_HIGHWAY_KML = 13.5;

const TIER_FACTOR: Record<MaintenanceTier, number> = {
  LOW: 0.9,
  MEDIUM: 1.0,
  HIGH: 1.2,
};

export function findIpvaRule(uf: string): StateIpvaRule {
  return BRAZIL_IPVA_RULES.find((r) => r.uf === uf) ?? BRAZIL_IPVA_RULES.find((r) => r.uf === 'SP')!;
}

export function defaultFuelPriceForType(fuelType: FuelType | null | undefined): number {
  return fuelType === 'DIESEL' ? 6.15 : 6.29;
}

export function calculateMonthlyCost(input: MonthlyCostInput): MonthlyCostBreakdown {
  const referenceYear = input.referenceYear ?? 2026;
  const fipe = Math.max(0, input.fipePriceBrl);
  const kmPerMonth = Math.max(0, input.kmPerMonth);
  const fuelPrice = Math.max(0, input.fuelPricePerLiter);

  const mix = DRIVE_MIX_OPTIONS.find((m) => m.id === input.driveMix) ?? DRIVE_MIX_OPTIONS[1];
  const urban = input.urbanKmL && input.urbanKmL > 0 ? input.urbanKmL : DEFAULT_URBAN_KML;
  const highway = input.highwayKmL && input.highwayKmL > 0 ? input.highwayKmL : DEFAULT_HIGHWAY_KML;

  const effectiveKmL = Number(
    (1 / (mix.urbanShare / urban + mix.highwayShare / highway)).toFixed(2),
  );
  const litersPerMonth = effectiveKmL > 0 ? kmPerMonth / effectiveKmL : 0;
  const fuelMonthlyBrl = litersPerMonth * fuelPrice;

  const rule = findIpvaRule(input.stateUf);
  const vehicleAge = Math.max(0, referenceYear - input.vehicleYear);
  const isIpvaExempt = rule.exemptAgeYears !== null && vehicleAge >= rule.exemptAgeYears;
  const ipvaAnnualBrl = isIpvaExempt ? 0 : fipe * (rule.ratePercent / 100);
  const licensingAnnualBrl = DEFAULT_LICENSING_ANNUAL_BRL;
  const ipvaMonthlyBrl = (ipvaAnnualBrl + licensingAnnualBrl) / 12;

  const basket = input.maintenanceBasketBrl && input.maintenanceBasketBrl > 0
    ? input.maintenanceBasketBrl
    : 2800;
  const tierFactor = TIER_FACTOR[input.maintenanceTier] ?? 1.0;
  const maintenanceAnnualRaw = (basket * 0.45 + 480) * tierFactor;
  const maintenanceMonthlyBrl = Math.round(maintenanceAnnualRaw / 12 / 10) * 10;

  const insuranceOpt =
    INSURANCE_PROFILE_OPTIONS.find((p) => p.id === input.insuranceProfile) ??
    INSURANCE_PROFILE_OPTIONS[1];
  const insuranceAnnualBrl = Math.max(insuranceOpt.minAnnualBrl, fipe * insuranceOpt.rate);
  const insuranceMonthlyBrl = insuranceAnnualBrl / 12;

  const monthlyTotalBrl =
    fuelMonthlyBrl + ipvaMonthlyBrl + maintenanceMonthlyBrl + insuranceMonthlyBrl;
  const annualTotalBrl = monthlyTotalBrl * 12;
  const costPerKmBrl = kmPerMonth > 0 ? monthlyTotalBrl / kmPerMonth : 0;

  const safeTotal = monthlyTotalBrl > 0 ? monthlyTotalBrl : 1;
  const fuelPct = Math.round((fuelMonthlyBrl / safeTotal) * 100);
  const ipvaPct = Math.round((ipvaMonthlyBrl / safeTotal) * 100);
  const maintenancePct = Math.round((maintenanceMonthlyBrl / safeTotal) * 100);
  const insurancePct = Math.max(0, 100 - fuelPct - ipvaPct - maintenancePct);

  let incomeRatioPct: number | null = null;
  let affordabilityStatus: AffordabilityStatus | null = null;
  if (input.monthlyIncomeBrl !== null && input.monthlyIncomeBrl > 0) {
    incomeRatioPct = Math.round((monthlyTotalBrl / input.monthlyIncomeBrl) * 100);
    if (incomeRatioPct <= 15) {
      affordabilityStatus = 'COMFORTABLE';
    } else if (incomeRatioPct <= 25) {
      affordabilityStatus = 'ATTENTION';
    } else {
      affordabilityStatus = 'HEAVY';
    }
  }

  return {
    monthlyTotalBrl,
    annualTotalBrl,
    costPerKmBrl,
    fuelMonthlyBrl,
    litersPerMonth,
    effectiveKmL,
    ipvaMonthlyBrl,
    ipvaAnnualBrl,
    licensingAnnualBrl,
    isIpvaExempt,
    ipvaRatePercent: rule.ratePercent,
    exemptAgeYears: rule.exemptAgeYears,
    maintenanceMonthlyBrl,
    insuranceMonthlyBrl,
    insuranceAnnualBrl,
    shares: { fuelPct, ipvaPct, maintenancePct, insurancePct },
    incomeRatioPct,
    affordabilityStatus,
  };
}
