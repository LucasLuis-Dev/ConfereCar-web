import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  formatTransmissionLabel,
  formatUsageProfileLabel,
} from '../../../../core/utils/formatters.util';
import { BadgeComponent, BadgeTone } from '../../../../shared/components/atoms/badge/badge.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { VehicleCardSummary } from '../../models/catalog.model';

@Component({
  selector: 'cc-vehicle-card',
  standalone: true,
  imports: [RouterLink, BadgeComponent, BrlCurrencyPipe, MaintenanceTierPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="v-card cc-card">
      <div class="v-card__header">
        <div>
          <span class="v-card__brand">{{ vehicle().brandName }}</span>
          <h3 class="v-card__title">{{ vehicle().displayName }}</h3>
        </div>
        <cc-badge [tone]="tierTone()">{{ vehicle().maintenanceTier | maintenanceTier }}</cc-badge>
      </div>

      <div class="v-card__tags">
        <cc-badge tone="neutral">{{ transmissionLabel() }}</cc-badge>
        @if (vehicle().engineCode) {
          <cc-badge tone="neutral">Motor {{ vehicle().engineCode }}</cc-badge>
        }
        @for (profile of profileLabels(); track profile) {
          <cc-badge tone="primary">{{ profile }}</cc-badge>
        }
      </div>

      <dl class="v-card__metrics">
        <div>
          <dt>FIPE referência</dt>
          <dd>{{ vehicle().fipePriceBrl | brlCurrency }}</dd>
        </div>
        <div>
          <dt>Cesta de manutenção</dt>
          <dd>{{ vehicle().maintenanceBasketBrl | brlCurrency }}</dd>
        </div>
      </dl>

      <div class="v-card__actions">
        <a
          class="cc-btn cc-btn-primary"
          [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug]"
        >
          Ver ficha completa
        </a>
        <a
          class="cc-btn cc-btn-outline"
          [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug, 'checklist']"
        >
          Checklist
        </a>
      </div>
    </article>
  `,
  styles: `
    .v-card {
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
      transition: transform 0.15s ease, box-shadow 0.15s ease;
    }
    .v-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--cc-shadow-md);
    }
    .v-card__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 0.75rem;
    }
    .v-card__brand {
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--cc-text-muted);
    }
    .v-card__title {
      margin: 0.125rem 0 0;
      font-size: 1.0625rem;
      line-height: 1.3;
    }
    .v-card__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
    }
    .v-card__metrics {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
      margin: 0;
      padding: 0.75rem;
      background: var(--cc-surface-muted);
      border-radius: var(--cc-radius-sm);
    }
    .v-card__metrics dt {
      font-size: 0.75rem;
      color: var(--cc-text-muted);
    }
    .v-card__metrics dd {
      margin: 0.125rem 0 0;
      font-size: 1rem;
      font-weight: 700;
    }
    .v-card__actions {
      display: flex;
      gap: 0.5rem;
      margin-top: auto;
    }
    .v-card__actions .cc-btn-primary {
      flex: 1;
    }
  `,
})
export class VehicleCardComponent {
  readonly vehicle = input.required<VehicleCardSummary>();

  protected readonly transmissionLabel = computed(() =>
    formatTransmissionLabel(this.vehicle().transmission),
  );

  protected readonly profileLabels = computed(() =>
    this.vehicle().usageProfiles.map(formatUsageProfileLabel),
  );

  protected readonly tierTone = computed<BadgeTone>(() => {
    switch (this.vehicle().maintenanceTier) {
      case 'LOW':
        return 'success';
      case 'MEDIUM':
        return 'warning';
      case 'HIGH':
        return 'danger';
    }
  });
}
