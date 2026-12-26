import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  formatTransmissionLabel,
  formatUsageProfileLabel,
} from '../../../../core/utils/formatters.util';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { VehicleCardSummary } from '../../models/catalog.model';

@Component({
  selector: 'cc-vehicle-card',
  standalone: true,
  imports: [RouterLink, BrlCurrencyPipe, MaintenanceTierPipe],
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
            <span>{{ vehicle().brandName }}</span>
          </div>
        }

        <span class="carcard__pill carcard__pill--tier" [class]="tierClass()">
          <span class="dot" aria-hidden="true"></span>
          {{ vehicle().maintenanceTier | maintenanceTier }}
        </span>

        @if (vehicle().ownerRating !== null) {
          <span class="carcard__pill carcard__pill--rating">
            <span class="star" aria-hidden="true">★</span>
            {{ formattedRating() }}
          </span>
        }
      </a>

      <div class="carcard__body">
        <div class="carcard__head">
          <h3 class="carcard__title">
            <a [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug]">
              {{ vehicle().brandName }} {{ vehicle().modelName }}
            </a>
          </h3>
          <p class="carcard__subtitle">{{ versionLabel() }}</p>
        </div>

        <div class="carcard__meta">
          <span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            {{ vehicle().yearStart }}–{{ vehicle().yearEnd }}
          </span>
          <span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="5" cy="6" r="2" />
              <circle cx="12" cy="6" r="2" />
              <circle cx="19" cy="6" r="2" />
              <path d="M5 8v8M12 8v8M19 8v4H5" />
            </svg>
            {{ transmissionLabel() }}
          </span>
        </div>

        <div class="carcard__prices">
          <div>
            <span class="carcard__price-label">Preço FIPE</span>
            <strong class="carcard__price carcard__price--fipe">
              {{ vehicle().fipePriceBrl | brlCurrency }}
            </strong>
          </div>
          <div>
            <span class="carcard__price-label">Cesta de peças</span>
            <strong class="carcard__price carcard__price--basket">
              {{ vehicle().maintenanceBasketBrl | brlCurrency }}
            </strong>
          </div>
        </div>

        <div class="carcard__footer">
          <div class="carcard__tags">
            @for (profile of profileLabels(); track profile) {
              <span class="carcard__tag">{{ profile }}</span>
            }
          </div>
          <a
            class="carcard__arrow"
            [routerLink]="['/carros', vehicle().brandSlug, vehicle().generationSlug]"
            [attr.aria-label]="'Abrir Raio-X de ' + vehicle().brandName + ' ' + vehicle().modelName"
          >
            →
          </a>
        </div>
      </div>
    </article>
  `,
  styles: `
    .carcard {
      background: #ffffff;
      border: 1px solid #e6edf2;
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 16px rgba(13, 36, 48, 0.04);
      animation: ccCardIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.22s ease;
    }
    .carcard:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 34px rgba(13, 36, 48, 0.1);
      border-color: #c5d6df;
    }
    .carcard__media {
      position: relative;
      height: 188px;
      background: #eef2f5;
      display: block;
      overflow: hidden;
    }
    .carcard__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .carcard:hover .carcard__media img {
      transform: scale(1.05);
    }
    .carcard__placeholder {
      height: 100%;
      display: grid;
      place-items: center;
      color: var(--cc-text-muted);
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 14px;
    }
    .carcard__pill {
      position: absolute;
      top: 12px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      font-size: 11px;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(10, 24, 34, 0.12);
    }
    .carcard__pill--tier {
      left: 12px;
    }
    .carcard__pill--tier .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }
    .carcard__pill--tier.is-low {
      color: #147a52;
    }
    .carcard__pill--tier.is-low .dot {
      background: #16845b;
    }
    .carcard__pill--tier.is-medium {
      color: #9e5d10;
    }
    .carcard__pill--tier.is-medium .dot {
      background: #d18b25;
    }
    .carcard__pill--tier.is-high {
      color: #a83c39;
    }
    .carcard__pill--tier.is-high .dot {
      background: #bd5350;
    }
    .carcard__pill--rating {
      right: 12px;
      color: #0d2430;
    }
    .star {
      color: #d18b25;
      font-size: 12px;
      line-height: 1;
    }
    .carcard__body {
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      flex: 1;
    }
    .carcard__title {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: -0.35px;
      color: #0d2430;
    }
    .carcard__title a:hover {
      color: var(--cc-primary);
    }
    .carcard__subtitle {
      margin: 2px 0 0;
      font-size: 12.5px;
      color: var(--cc-text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .carcard__meta {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 12px;
      color: var(--cc-text-secondary);
    }
    .carcard__meta span {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .carcard__prices {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--cc-divider);
    }
    .carcard__price-label {
      display: block;
      font-size: 11px;
      font-weight: 600;
      color: var(--cc-text-muted);
      margin-bottom: 2px;
    }
    .carcard__price {
      display: block;
      font-family: var(--cc-font-display);
      font-size: 17px;
      font-weight: 800;
      letter-spacing: -0.35px;
    }
    .carcard__price--fipe {
      color: var(--cc-blue);
    }
    .carcard__price--basket {
      color: #0d2430;
    }
    .carcard__footer {
      margin-top: auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .carcard__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .carcard__tag {
      font-size: 11px;
      font-weight: 600;
      color: var(--cc-text-secondary);
      background: #f1f5f8;
      padding: 3px 9px;
      border-radius: 6px;
    }
    .carcard__arrow {
      font-size: 16px;
      font-weight: 700;
      color: var(--cc-text-muted);
      display: inline-block;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.18s ease;
    }
    .carcard:hover .carcard__arrow {
      color: var(--cc-primary);
      transform: translateX(5px);
    }
  `,
})
export class VehicleCardComponent {
  readonly vehicle = input.required<VehicleCardSummary>();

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
