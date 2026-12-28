import { VehicleCardSummary } from '../../catalog/models/catalog.model';

export type QuizBudgetId =
  | 'up-to-17k'
  | '17k-23k'
  | '23k-35k'
  | '35k-50k'
  | '50k-70k'
  | 'above-70k';

export type QuizTransmissionPref = 'ANY' | 'MANUAL' | 'AUTO_CVT';
export type QuizUsagePref = 'PRIMEIRO_CARRO' | 'URBANO' | 'ESTRADA' | 'FAMILIA';
export type QuizMaintenancePref = 'LOW' | 'MEDIUM' | 'ANY';

export interface QuizBudgetOption {
  readonly id: QuizBudgetId;
  readonly label: string;
  readonly hint: string;
  readonly totalBudgetBrl: number | null;
  readonly minCarPriceBrl: number;
  readonly maxCarPriceBrl: number | null;
  readonly reserveBrl: number;
}

export interface QuizSimpleOption<T extends string> {
  readonly id: T;
  readonly label: string;
  readonly description: string;
  readonly tag?: string;
}

export interface CarQuizAnswers {
  readonly budgetId: QuizBudgetId;
  readonly transmission: QuizTransmissionPref;
  readonly usage: QuizUsagePref;
  readonly maintenance: QuizMaintenancePref;
}

export interface QuizRecommendation {
  readonly vehicle: VehicleCardSummary;
  readonly score: number;
  readonly matchPercent: number;
  readonly rankLabel: string;
  readonly reasons: readonly string[];
  readonly estimatedReserveLeftBrl: number | null;
}

export const QUIZ_BUDGET_OPTIONS: readonly QuizBudgetOption[] = [
  {
    id: 'up-to-17k',
    label: 'Até R$ 17 mil',
    hint: 'Carro até R$ 15 mil + R$ 2 mil de reserva',
    totalBudgetBrl: 17000,
    minCarPriceBrl: 0,
    maxCarPriceBrl: 15000,
    reserveBrl: 2000,
  },
  {
    id: '17k-23k',
    label: 'R$ 17 a 23 mil',
    hint: 'Carro até R$ 20 mil + R$ 3 mil de reserva',
    totalBudgetBrl: 23000,
    minCarPriceBrl: 14000,
    maxCarPriceBrl: 20000,
    reserveBrl: 3000,
  },
  {
    id: '23k-35k',
    label: 'R$ 23 a 35 mil',
    hint: 'Carro até R$ 31 mil + R$ 4 mil de reserva',
    totalBudgetBrl: 35000,
    minCarPriceBrl: 19000,
    maxCarPriceBrl: 31000,
    reserveBrl: 4000,
  },
  {
    id: '35k-50k',
    label: 'R$ 35 a 50 mil',
    hint: 'Carro até R$ 45 mil + R$ 5 mil de reserva',
    totalBudgetBrl: 50000,
    minCarPriceBrl: 30000,
    maxCarPriceBrl: 45000,
    reserveBrl: 5000,
  },
  {
    id: '50k-70k',
    label: 'R$ 50 a 70 mil',
    hint: 'Carro até R$ 63 mil + R$ 7 mil de reserva',
    totalBudgetBrl: 70000,
    minCarPriceBrl: 44000,
    maxCarPriceBrl: 63000,
    reserveBrl: 7000,
  },
  {
    id: 'above-70k',
    label: 'Acima de R$ 70 mil',
    hint: 'Sedãs médios, SUVs e picapes (reserve ~10%)',
    totalBudgetBrl: null,
    minCarPriceBrl: 63000,
    maxCarPriceBrl: null,
    reserveBrl: 8000,
  },
];

export const QUIZ_TRANSMISSION_OPTIONS: readonly QuizSimpleOption<QuizTransmissionPref>[] = [
  {
    id: 'ANY',
    label: 'Tanto faz',
    description: 'Quero ver as melhores opções independentemente do câmbio.',
    tag: 'Mais opções',
  },
  {
    id: 'MANUAL',
    label: 'Manual',
    description: 'Mais barato de manter, simples de reparar e ótimo para aprender.',
    tag: 'Menor custo',
  },
  {
    id: 'AUTO_CVT',
    label: 'Automático ou CVT',
    description: 'Priorizo conforto no trânsito e evito câmbios automatizados problemáticos.',
    tag: 'Conforto',
  },
];

export const QUIZ_USAGE_OPTIONS: readonly QuizSimpleOption<QuizUsagePref>[] = [
  {
    id: 'PRIMEIRO_CARRO',
    label: 'Primeiro carro',
    description: 'Simples, confiável, fácil de estacionar e barato para manter.',
  },
  {
    id: 'URBANO',
    label: 'Cidade / dia a dia',
    description: 'Foco em economia de combustível e agilidade no trânsito.',
  },
  {
    id: 'ESTRADA',
    label: 'Estrada e viagens',
    description: 'Mais estabilidade, retomada e fôlego em rodovias.',
  },
  {
    id: 'FAMILIA',
    label: 'Família e espaço',
    description: 'Priorizo conforto interno e bom porta-malas.',
  },
];

export const QUIZ_MAINTENANCE_OPTIONS: readonly QuizSimpleOption<QuizMaintenancePref>[] = [
  {
    id: 'LOW',
    label: 'A menor possível',
    description: 'Quero peças baratas e mecânica bem conhecida em qualquer oficina.',
    tag: 'Economia',
  },
  {
    id: 'MEDIUM',
    label: 'Equilibrada',
    description: 'Aceito pagar um pouco mais por conforto, espaço ou desempenho.',
    tag: 'Custo-benefício',
  },
  {
    id: 'ANY',
    label: 'Sem restrição rígida',
    description: 'Posso planejar reserva maior se o carro entregar o que busco.',
    tag: 'Flexível',
  },
];
