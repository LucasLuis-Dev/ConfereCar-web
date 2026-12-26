import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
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
  readonly vehicle = input.required<VehicleCardSummary>();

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
