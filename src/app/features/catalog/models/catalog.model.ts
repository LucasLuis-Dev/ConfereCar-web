import {
  MaintenanceTier,
  TransmissionType,
  UsageProfile,
  VehicleSortOption,
} from '../../../shared/models/vehicle-enums.model';

export interface BrandSummary {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly logoUrl: string | null;
  readonly vehicleCount: number;
}

export interface VehicleCardSummary {
  readonly id: string;
  readonly brandName: string;
  readonly brandSlug: string;
  readonly modelName: string;
  readonly generationSlug: string;
  readonly displayName: string;
  readonly engineCode: string | null;
  readonly yearStart: number;
  readonly yearEnd: number;
  readonly transmission: TransmissionType;
  readonly fipePriceBrl: number | null;
  readonly fipeReferenceMonth?: string | null;
  readonly fipeReferenceYear?: number | null;
  readonly maintenanceBasketBrl: number | null;
  readonly maintenanceTier: MaintenanceTier;
  readonly ownerRating: number | null;
  readonly usageProfiles: readonly UsageProfile[];
  readonly thumbnailUrl: string | null;
}

export interface VehicleSearchParams {
  readonly q?: string;
  readonly brandSlug?: string;
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly transmission?: TransmissionType;
  readonly maintenanceTier?: MaintenanceTier;
  readonly usageProfile?: UsageProfile;
  readonly sort?: VehicleSortOption;
  readonly page?: number;
  readonly size?: number;
}
