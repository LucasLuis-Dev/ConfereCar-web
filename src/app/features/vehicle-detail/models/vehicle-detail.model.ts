import {
  ChecklistCategory,
  ChecklistPriority,
  DefectSeverity,
  FuelType,
  TimingType,
} from '../../../shared/models/vehicle-enums.model';
import { VehicleCardSummary } from '../../catalog/models/catalog.model';

export interface TechnicalSpecs {
  readonly displacementCc: number | null;
  readonly powerHp: number | null;
  readonly torqueKgfm: number | null;
  readonly fuelType: FuelType | null;
  readonly timingType: TimingType | null;
  readonly trunkCapacityLiters: number | null;
}

export interface RealConsumption {
  readonly urbanKmL: number | null;
  readonly highwayKmL: number | null;
  readonly notes: string | null;
}

export interface ChronicDefect {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly severity: DefectSeverity;
  readonly recurrenceScore: number;
  readonly estimatedRepairCostBrl: number | null;
  readonly sourceCount: number;
}

export interface MaintenanceBasketItem {
  readonly partCategory: string;
  readonly partName: string;
  readonly medianPriceBrl: number;
  readonly sampleSize: number;
  readonly trustedBrands: readonly string[];
}

export interface MaintenanceBasketSnapshot {
  readonly totalMedianBrl: number;
  readonly collectedAt: string;
  readonly staleData: boolean;
  readonly items: readonly MaintenanceBasketItem[];
}

export interface FipeReferenceSnapshot {
  readonly fipeCode: string;
  readonly referenceMonth: string;
  readonly fipePriceBrl: number;
  readonly recommendedCashMinBrl: number;
  readonly recommendedCashMaxBrl: number;
  readonly updatedAt: string | null;
}

export interface FipeHistoryPoint {
  readonly referenceMonth: string;
  readonly monthDate: string;
  readonly fipePriceBrl: number;
  readonly source: string;
}

export interface DetailChecklistItem {
  readonly id: string;
  readonly category: ChecklistCategory;
  readonly title: string;
  readonly inspectionInstruction: string;
  readonly priority: ChecklistPriority;
  readonly displayOrder: number;
}

export interface OwnerReview {
  readonly id: string;
  readonly authorLabel: string;
  readonly sourcePlatform: string;
  readonly sourceUrl: string | null;
  readonly rating: number;
  readonly quote: string;
  readonly helpfulCount: number;
  readonly createdAt: string;
}

export type VideoVerdict = 'RECOMENDADO' | 'COM_RESSALVAS' | 'CAUTELA';

export interface ReviewVideo {
  readonly id: string;
  readonly youtubeVideoId: string;
  readonly channelName: string;
  readonly title: string;
  readonly channelOpinion: string;
  readonly verdict: VideoVerdict;
  readonly displayOrder: number;
}

export interface VehicleDetail {
  readonly summary: VehicleCardSummary;
  readonly specs: TechnicalSpecs | null;
  readonly realConsumption: RealConsumption | null;
  readonly pros: readonly string[];
  readonly cons: readonly string[];
  readonly chronicDefects: readonly ChronicDefect[];
  readonly maintenanceBasket: MaintenanceBasketSnapshot | null;
  readonly fipeReference: FipeReferenceSnapshot | null;
  readonly fipeHistory?: readonly FipeHistoryPoint[];
  readonly checklistItems: readonly DetailChecklistItem[];
  readonly reviewConsensus: string | null;
  readonly ownerReviews: readonly OwnerReview[];
  readonly reviewVideos: readonly ReviewVideo[];
  readonly updatedAt: string;
}
