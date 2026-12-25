import {
  ChecklistCategory,
  DefectSeverity,
  FuelType,
  MaintenanceTier,
  TimingType,
  TransmissionType,
  UsageProfile,
} from '../../shared/models/vehicle-enums.model';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 2,
});

export function formatBrl(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '-';
  }
  return brlFormatter.format(value);
}

export function formatKmL(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '-';
  }
  return `${value.toFixed(1).replace('.', ',')} km/L`;
}

export function formatTransmissionLabel(value: TransmissionType): string {
  const labels: Record<TransmissionType, string> = {
    MANUAL: 'Manual',
    AUTOMATIC: 'Automático',
    CVT: 'CVT',
    AUTOMATED: 'Automatizado',
  };
  return labels[value];
}

export function formatMaintenanceTierLabel(value: MaintenanceTier): string {
  const labels: Record<MaintenanceTier, string> = {
    LOW: 'Manutenção baixa',
    MEDIUM: 'Manutenção média',
    HIGH: 'Manutenção alta',
  };
  return labels[value];
}

export function formatUsageProfileLabel(value: UsageProfile): string {
  const labels: Record<UsageProfile, string> = {
    PRIMEIRO_CARRO: 'Primeiro carro',
    URBANO: 'Urbano',
    ESTRADA: 'Estrada',
    FAMILIA: 'Família',
  };
  return labels[value];
}

export function formatDefectSeverityLabel(value: DefectSeverity): string {
  const labels: Record<DefectSeverity, string> = {
    LOW: 'Baixa',
    MEDIUM: 'Média',
    HIGH: 'Alta',
    CRITICAL: 'Crítica',
  };
  return labels[value];
}

export function formatChecklistCategoryLabel(value: ChecklistCategory): string {
  const labels: Record<ChecklistCategory, string> = {
    MOTOR_VAZAMENTOS: 'Motor e Vazamentos',
    CAMBIO: 'Câmbio e Embreagem',
    ELETRICA: 'Sistema Elétrico',
    SUSPENSAO_FREIOS: 'Suspensão e Freios',
    CARROCERIA_DOC: 'Carroceria e Documentação',
  };
  return labels[value];
}

export function formatFuelTypeLabel(value: FuelType): string {
  const labels: Record<FuelType, string> = {
    FLEX: 'Flex',
    GASOLINE: 'Gasolina',
    ETHANOL: 'Etanol',
    DIESEL: 'Diesel',
  };
  return labels[value];
}

export function formatTimingTypeLabel(value: TimingType): string {
  return value === 'TIMING_CHAIN' ? 'Corrente de comando' : 'Correia dentada';
}
