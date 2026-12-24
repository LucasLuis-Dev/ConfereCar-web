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
    <article class="carcard">
      <a
        class="carcard__media"
        [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug]"
        [attr.aria-label]="'Ver Raio-X de ' + vehicle().brandName + ' ' + vehicle().displayName"
      >
        @if (vehicle().thumbnailUrl) {
          <img
            [src]="vehicle().thumbnailUrl!"
            [alt]="vehicle().brandName + ' ' + vehicle().displayName"
            loading="lazy"
          />
        } @else {
          <div class="carcard__placeholder" aria-hidden="true">
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
              <circle cx="7" cy="17" r="2"/>
              <path d="M9 17h6"/>
              <circle cx="17" cy="17" r="2"/>
            </svg>
            <span>{{ vehicle().brandName }}</span>
          </div>
        }
      </a>

      <div class="carcard__body">
        <div class="carcard__head">
          <div class="carcard__title-row">
            <h3 class="carcard__title">
              <a [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug]">
                {{ vehicle().brandName }} {{ cleanTitle() }}
              </a>
            </h3>
            <span class="carcard__year-pill">{{ vehicle().yearStart }}–{{ vehicle().yearEnd }}</span>
          </div>
          <p class="carcard__gen">
            @if (vehicle().engineCode) {
              <span>Motor {{ vehicle().engineCode }} · </span>
            }
            <span>{{ transmissionLabel() }}</span>
          </p>
        </div>

        <div class="carcard__price-row">
          <strong class="carcard__price">{{ vehicle().fipePriceBrl | brlCurrency }}</strong>
          <span class="carcard__price-label">FIPE</span>
        </div>

        <div class="carcard__tags">
          <cc-badge [tone]="tierTone()">{{ vehicle().maintenanceTier | maintenanceTier }}</cc-badge>
          <cc-badge tone="primary">{{ transmissionLabel() }}</cc-badge>
          @for (profile of profileLabels(); track profile) {
            <cc-badge tone="neutral">{{ profile }}</cc-badge>
          }
        </div>

        <div class="carcard__footer">
          <span class="carcard__rating">
            @if (vehicle().ownerRating !== null) {
              <span class="star" aria-hidden="true">★</span>
              <strong>{{ formattedRating() }}</strong> dos donos
            } @else {
              Cesta: <strong>{{ vehicle().maintenanceBasketBrl | brlCurrency }}</strong>
            }
          </span>
          <a
            class="cc-link-cta"
            [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug]"
          >
            Ver Raio-X →
          </a>
        </div>
      </div>
    </article>
  `,
  styles: `
    .carcard {
      background: var(--cc-surface);
      border: 1px solid var(--cc-border);
      border-radius: 18px;
      box-shadow: 0 6px 22px rgba(16, 44, 61, 0.05);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
    }
    .carcard:hover {
      transform: translateY(-3px);
      box-shadow: var(--cc-shadow);
      border-color: #d1dce5;
    }
    .carcard__media {
      position: relative;
      height: 156px;
      background: linear-gradient(135deg, #102c3d 0%, #1c475f 65%, #16845b 140%);
      display: block;
      overflow: hidden;
    }
    .carcard__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .carcard__placeholder {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      color: rgba(255, 255, 255, 0.85);
      font-family: var(--cc-font-display);
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .carcard__title-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }
    .carcard__year-pill {
      flex-shrink: 0;
      white-space: nowrap;
      font-size: 10.5px;
      font-weight: 800;
      color: var(--cc-text-secondary);
      background: var(--cc-surface-muted);
      border: 1px solid var(--cc-border);
      padding: 2px 7px;
      border-radius: 99px;
      margin-top: 1px;
    }
    .carcard__body {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      flex: 1;
    }
    .carcard__title {
      margin: 0;
      font-size: 14.5px;
      font-weight: 800;
      letter-spacing: -0.25px;
      line-height: 1.28;
    }
    .carcard__title a:hover {
      color: var(--cc-primary);
    }
    .carcard__gen {
      margin: 2px 0 0;
      font-size: 11.5px;
      color: var(--cc-text-muted);
    }
    .carcard__price-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }
    .carcard__price {
      font-family: var(--cc-font-display);
      font-size: 19px;
      font-weight: 800;
      letter-spacing: -0.4px;
      color: var(--cc-text);
    }
    .carcard__price-label {
      font-size: 11px;
      font-weight: 700;
      color: var(--cc-text-muted);
      text-transform: uppercase;
    }
    .carcard__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .carcard__footer {
      margin-top: auto;
      padding-top: 10px;
      border-top: 1px solid var(--cc-divider);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12px;
      color: var(--cc-text-muted);
    }
    .carcard__rating {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .carcard__rating strong {
      color: var(--cc-text);
    }
    .star {
      color: var(--cc-gold);
      font-size: 13px;
    }
  `,
})
export class VehicleCardComponent {
  readonly vehicle = input.required<VehicleCardSummary>();

  protected readonly transmissionLabel = computed(() =>
    formatTransmissionLabel(this.vehicle().transmission),
  );

  protected readonly cleanTitle = computed(() =>
    this.vehicle()
      .displayName.replace(/\s*\(\d{4}[–-]\d{4}\)\s*$/, '')
      .trim(),
  );

  protected readonly formattedRating = computed(() => {
    const rating = this.vehicle().ownerRating;
    return rating !== null ? rating.toFixed(1).replace('.', ',') : '—';
  });

  protected readonly profileLabels = computed(() =>
    this.vehicle().usageProfiles.slice(0, 2).map(formatUsageProfileLabel),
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
