import {
  formatBrl,
  formatMaintenanceTierLabel,
  formatTransmissionLabel,
  formatUsageProfileLabel,
} from '../../../core/utils/formatters.util';
import { VehicleCardSummary } from '../../catalog/models/catalog.model';
import {
  CarQuizAnswers,
  QUIZ_BUDGET_OPTIONS,
  QuizBudgetOption,
  QuizRecommendation,
} from './car-quiz.model';

const RANK_LABELS = ['#1 Melhor escolha', '#2 Ótima alternativa', '#3 Boa opção'] as const;

export function findQuizBudgetOption(budgetId: CarQuizAnswers['budgetId']): QuizBudgetOption {
  return QUIZ_BUDGET_OPTIONS.find((opt) => opt.id === budgetId) ?? QUIZ_BUDGET_OPTIONS[2];
}

export function recommendVehicles(
  catalog: readonly VehicleCardSummary[],
  answers: CarQuizAnswers,
  limit = 3,
): QuizRecommendation[] {
  if (catalog.length === 0 || limit <= 0) {
    return [];
  }

  const budget = findQuizBudgetOption(answers.budgetId);

  const scored = catalog.map((vehicle) => {
    const fipe = vehicle.fipePriceBrl;
    let score = 0;
    const reasons: string[] = [];

    // 1. Budget fit (max 40 pts)
    if (fipe === null || fipe <= 0) {
      score += 8;
    } else if (budget.maxCarPriceBrl === null) {
      if (fipe >= budget.minCarPriceBrl) {
        score += 40;
        reasons.push(`FIPE de ${formatBrl(fipe)} dentro da faixa buscada`);
      } else {
        const ratio = fipe / Math.max(1, budget.minCarPriceBrl);
        score += Math.max(12, Math.round(ratio * 34));
      }
    } else if (fipe <= budget.maxCarPriceBrl && fipe >= budget.minCarPriceBrl) {
      score += 40;
      const reserve = budget.totalBudgetBrl !== null ? Math.max(0, budget.totalBudgetBrl - fipe) : null;
      if (reserve !== null && reserve >= 1000) {
        reasons.push(`FIPE de ${formatBrl(fipe)}, sobrando ~${formatBrl(reserve)} para reserva`);
      } else {
        reasons.push(`FIPE de ${formatBrl(fipe)} dentro do seu teto`);
      }
    } else if (fipe < budget.minCarPriceBrl) {
      const gapRatio = (budget.minCarPriceBrl - fipe) / Math.max(1, budget.minCarPriceBrl);
      score += Math.max(18, Math.round(35 - gapRatio * 20));
      reasons.push(`Abaixo do teto (${formatBrl(fipe)}), liberando mais reserva`);
    } else {
      const overRatio = (fipe - budget.maxCarPriceBrl) / Math.max(1, budget.maxCarPriceBrl);
      if (overRatio <= 0.12) {
        score += 24;
      } else if (overRatio <= 0.25) {
        score += 12;
      } else {
        score += 0;
      }
    }

    // 2. Transmission preference (max 25 pts; avoid AUTOMATED traps)
    const tr = vehicle.transmission;
    if (answers.transmission === 'MANUAL') {
      if (tr === 'MANUAL') {
        score += 25;
        reasons.push('Câmbio manual simples e mais econômico para reparar');
      } else if (tr === 'AUTOMATED') {
        score -= 10;
      } else {
        score += 6;
      }
    } else if (answers.transmission === 'AUTO_CVT') {
      if (tr === 'AUTOMATIC' || tr === 'CVT') {
        score += 25;
        reasons.push(
          tr === 'CVT'
            ? 'Câmbio CVT confortável e suave no trânsito'
            : 'Câmbio automático tradicional para mais conforto',
        );
      } else if (tr === 'AUTOMATED') {
        score -= 15;
      } else {
        score += 4;
      }
    } else {
      if (tr === 'MANUAL' || tr === 'AUTOMATIC' || tr === 'CVT') {
        score += 20;
      } else {
        score -= 8;
      }
    }

    // 3. Usage profile (max 20 pts)
    if (vehicle.usageProfiles.includes(answers.usage)) {
      score += 20;
      reasons.push(`Indicado para perfil ${formatUsageProfileLabel(answers.usage).toLowerCase()}`);
    } else if (
      answers.usage === 'PRIMEIRO_CARRO' &&
      vehicle.usageProfiles.includes('URBANO') &&
      vehicle.maintenanceTier === 'LOW'
    ) {
      score += 12;
    } else if (answers.usage === 'FAMILIA' && vehicle.usageProfiles.includes('ESTRADA')) {
      score += 8;
    } else {
      score += 4;
    }

    // 4. Maintenance tolerance (max 15 pts)
    if (answers.maintenance === 'LOW') {
      if (vehicle.maintenanceTier === 'LOW') {
        score += 15;
        reasons.push('Cesta de peças enxuta e manutenção baixa');
      } else if (vehicle.maintenanceTier === 'MEDIUM') {
        score += 6;
      } else {
        score -= 4;
      }
    } else if (answers.maintenance === 'MEDIUM') {
      if (vehicle.maintenanceTier === 'LOW') {
        score += 15;
        reasons.push('Manutenção baixa, abaixo até do limite aceito');
      } else if (vehicle.maintenanceTier === 'MEDIUM') {
        score += 14;
        reasons.push('Custo de manutenção equilibrado para a categoria');
      } else {
        score += 2;
      }
    } else {
      score += vehicle.maintenanceTier === 'LOW' ? 14 : vehicle.maintenanceTier === 'MEDIUM' ? 12 : 10;
    }

    // 5. Owner rating tie-breaker (up to +8 pts)
    const ratingBonus = vehicle.ownerRating !== null ? Math.min(8, Math.max(0, (vehicle.ownerRating - 6) * 2)) : 3;
    const finalScore = score + ratingBonus;

    // Fallback reason chips to guarantee clear explanation
    if (reasons.length < 3) {
      const basketText = vehicle.maintenanceBasketBrl
        ? `Cesta estimada em ${formatBrl(vehicle.maintenanceBasketBrl)} (${formatMaintenanceTierLabel(vehicle.maintenanceTier).toLowerCase()})`
        : formatMaintenanceTierLabel(vehicle.maintenanceTier);
      if (!reasons.some((r) => r.toLowerCase().includes('manutenção') || r.toLowerCase().includes('cesta'))) {
        reasons.push(basketText);
      }
    }
    if (reasons.length < 3 && vehicle.ownerRating !== null) {
      reasons.push(
        `Boa avaliação dos donos (${vehicle.ownerRating.toFixed(1).replace('.', ',')}/10) · câmbio ${formatTransmissionLabel(vehicle.transmission).toLowerCase()}`,
      );
    }

    const matchPercent = Math.max(52, Math.min(98, Math.round((finalScore / 108) * 100)));
    const estimatedReserveLeftBrl =
      budget.totalBudgetBrl !== null && fipe !== null ? budget.totalBudgetBrl - fipe : null;

    return {
      vehicle,
      score: finalScore,
      matchPercent,
      reasons: reasons.slice(0, 3),
      estimatedReserveLeftBrl,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const selected: QuizRecommendation[] = [];
  const usedModels = new Set<string>();

  for (const candidate of scored) {
    const modelKey = `${candidate.vehicle.brandSlug}:${candidate.vehicle.modelName.toLowerCase()}`;
    if (usedModels.has(modelKey)) {
      continue;
    }
    usedModels.add(modelKey);
    selected.push({
      vehicle: candidate.vehicle,
      score: candidate.score,
      matchPercent: candidate.matchPercent,
      rankLabel: RANK_LABELS[selected.length] ?? `#${selected.length + 1} Opção`,
      reasons: candidate.reasons,
      estimatedReserveLeftBrl: candidate.estimatedReserveLeftBrl,
    });
    if (selected.length >= limit) {
      break;
    }
  }

  return selected;
}
