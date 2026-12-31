import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompareStateService } from '../../../../core/services/compare-state.service';
import { FavoritesStateService } from '../../../../core/services/favorites-state.service';
import { ToastService } from '../../../../core/services/toast.service';
import {
  formatShortFipeMonth,
  formatTransmissionLabel,
  formatUsageProfileLabel,
  toWebpUrl,
} from '../../../../core/utils/formatters.util';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { VehicleCardSummary } from '../../models/catalog.model';

@Component({
  selector: 'cc-vehicle-card',
  standalone: true,
  imports: [RouterLink, BrlCurrencyPipe, MaintenanceTierPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vehicle-card.component.html',
  styleUrl: './vehicle-card.component.scss',
})
export class VehicleCardComponent {
  private readonly compareState = inject(CompareStateService);
  private readonly favoritesState = inject(FavoritesStateService);
  private readonly toast = inject(ToastService);
  readonly vehicle = input.required<VehicleCardSummary>();

  protected readonly isCompared = computed(() =>
    this.compareState.isSelected(this.vehicle().brandSlug, this.vehicle().generationSlug),
  );

  protected readonly isFavorite = computed(() =>
    this.favoritesState.isFavorite(this.vehicle().brandSlug, this.vehicle().generationSlug),
  );

  protected toggleCompare(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const v = this.vehicle();
    this.compareState.toggle({
      brandSlug: v.brandSlug,
      generationSlug: v.generationSlug,
      brandName: v.brandName,
      modelName: v.modelName,
      displayName: v.displayName,
      thumbnailUrl: v.thumbnailUrl,
      fipePriceBrl: v.fipePriceBrl,
    });
  }

  protected toggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const added = this.favoritesState.toggle(this.vehicle());
    this.toast.show(
      added ? 'Salvo nos favoritos' : 'Removido dos favoritos',
      added ? 'success' : 'info',
    );
  }

  protected readonly webpUrl = computed(() => toWebpUrl(this.vehicle().thumbnailUrl));

  protected readonly transmissionLabel = computed(() =>
    formatTransmissionLabel(this.vehicle().transmission),
  );

  protected readonly versionLabel = computed(() => {
    const raw = this.vehicle()
      .displayName.replace(/\s*\(\d{4}[–-]\d{4}\)\s*$/, '')
      .trim();
    const model = this.vehicle().modelName;
    const stripped = raw.startsWith(model) ? raw.slice(model.length).trim() : raw;
    const engine = this.vehicle().engineCode;
    if (stripped && engine && !stripped.toLowerCase().includes(engine.toLowerCase())) {
      return `${stripped} · ${engine}`;
    }
    return stripped || (engine ? `Motor ${engine}` : this.transmissionLabel());
  });

  protected readonly fipeLabel = computed(() => {
    const year = this.vehicle().fipeReferenceYear;
    const month = formatShortFipeMonth(this.vehicle().fipeReferenceMonth);
    if (year && month) {
      return `FIPE ${year} · ${month}`;
    }
    if (year) {
      return `FIPE ${year}`;
    }
    if (month) {
      return `FIPE · ${month}`;
    }
    return 'Preço FIPE';
  });

  protected readonly formattedRating = computed(() => {
    const rating = this.vehicle().ownerRating;
    return rating !== null ? rating.toFixed(1).replace('.', ',') : '-';
  });

  protected readonly profileLabels = computed(() =>
    this.vehicle().usageProfiles.slice(0, 2).map(formatUsageProfileLabel),
  );

  protected readonly tierClass = computed(() => {
    switch (this.vehicle().maintenanceTier) {
      case 'LOW':
        return 'is-low';
      case 'MEDIUM':
        return 'is-medium';
      case 'HIGH':
        return 'is-high';
    }
  });
}
