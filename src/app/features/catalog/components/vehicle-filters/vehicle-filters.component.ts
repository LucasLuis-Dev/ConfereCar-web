import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  MaintenanceTier,
  TransmissionType,
  UsageProfile,
  VehicleSortOption,
} from '../../../../shared/models/vehicle-enums.model';
import { priceRangeValidator } from '../../../../shared/validators/price-range.validator';
import { BrandSummary, VehicleSearchParams } from '../../models/catalog.model';

@Component({
  selector: 'cc-vehicle-filters',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="filterbar" [formGroup]="form" (ngSubmit)="submitFilters()" novalidate>
      <div class="filterbar__controls">
        <span class="filterbar__label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="7" y1="12" x2="17" y2="12" />
            <line x1="10" y1="18" x2="14" y2="18" />
          </svg>
          Filtros
        </span>

        <select formControlName="brandSlug" aria-label="Filtrar por marca" (change)="submitFilters()">
          <option value="">Marca</option>
          @for (brand of brands(); track brand.id) {
            <option [value]="brand.slug">{{ brand.name }} ({{ brand.vehicleCount }})</option>
          }
        </select>

        <select formControlName="transmission" aria-label="Filtrar por câmbio" (change)="submitFilters()">
          <option value="">Câmbio</option>
          <option value="MANUAL">Manual</option>
          <option value="AUTOMATIC">Automático</option>
          <option value="CVT">CVT</option>
          <option value="AUTOMATED">Automatizado</option>
        </select>

        <select formControlName="maintenanceTier" aria-label="Filtrar por manutenção" (change)="submitFilters()">
          <option value="">Manutenção</option>
          <option value="LOW">Baixa</option>
          <option value="MEDIUM">Média</option>
          <option value="HIGH">Alta</option>
        </select>

        <select formControlName="usageProfile" aria-label="Filtrar por perfil de uso" (change)="submitFilters()">
          <option value="">Perfil de uso</option>
          <option value="PRIMEIRO_CARRO">Primeiro carro</option>
          <option value="URBANO">Urbano</option>
          <option value="ESTRADA">Estrada</option>
          <option value="FAMILIA">Família</option>
        </select>

        <div class="filterbar__sort">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
          </svg>
          <select formControlName="sort" aria-label="Ordenar resultados" (change)="submitFilters()">
            <option value="POPULARITY_DESC">Mais relevantes</option>
            <option value="MAINTENANCE_ASC">Menor manutenção</option>
            <option value="PRICE_ASC">Menor preço FIPE</option>
            <option value="PRICE_DESC">Maior preço FIPE</option>
          </select>
        </div>

        <button type="button" class="filterbar__reset" (click)="clear()">Limpar</button>
      </div>

      @if (form.hasError('invalidPriceRange')) {
        <p class="filterbar__error" role="alert">
          O preço mínimo não pode ser maior que o preço máximo.
        </p>
      }
    </form>
  `,
  styles: `
    .filterbar {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
    }
    .filterbar__controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    .filterbar__label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 600;
      color: var(--cc-text-secondary);
      margin-right: 4px;
    }
    .filterbar select {
      border: 1px solid #e3eaf0;
      border-radius: 10px;
      background: #ffffff;
      color: var(--cc-text);
      font-family: var(--cc-font-body);
      font-size: 13px;
      font-weight: 600;
      padding: 8px 13px;
      cursor: pointer;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .filterbar select:hover {
      border-color: #cbd5e1;
    }
    .filterbar select:focus {
      outline: none;
      border-color: var(--cc-blue-border);
      box-shadow: 0 0 0 3px var(--cc-blue-soft);
    }
    .filterbar__sort {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-left: auto;
      color: var(--cc-text-secondary);
    }
    .filterbar__sort select {
      border-color: transparent;
      background: transparent;
      padding: 6px 4px;
      font-weight: 700;
    }
    .filterbar__sort select:hover {
      border-color: #e3eaf0;
      background: #f8fafc;
    }
    @media (max-width: 720px) {
      .filterbar__sort {
        margin-left: 0;
      }
    }
    .filterbar__reset {
      border: 0;
      background: transparent;
      color: var(--cc-primary);
      font-family: var(--cc-font-body);
      font-size: 13px;
      font-weight: 700;
      padding: 8px 10px;
      cursor: pointer;
    }
    .filterbar__reset:hover {
      text-decoration: underline;
    }
    .filterbar__error {
      margin: 0;
      font-size: 12.5px;
      color: var(--cc-danger);
      font-weight: 600;
    }
  `,
})
export class VehicleFiltersComponent {
  private readonly fb = inject(FormBuilder);

  readonly brands = input<readonly BrandSummary[]>([]);
  readonly criteria = input<VehicleSearchParams>({});
  readonly filtersChange = output<Partial<VehicleSearchParams>>();
  readonly filtersReset = output<void>();

  protected readonly form = this.fb.group(
    {
      q: [''],
      brandSlug: [''],
      transmission: [''],
      maintenanceTier: [''],
      usageProfile: [''],
      minPrice: [null as number | null],
      maxPrice: [null as number | null],
      sort: ['POPULARITY_DESC' as VehicleSortOption],
    },
    { validators: [priceRangeValidator] },
  );

  constructor() {
    effect(() => {
      const c = this.criteria();
      this.form.patchValue(
        {
          q: c.q ?? '',
          brandSlug: c.brandSlug ?? '',
          transmission: c.transmission ?? '',
          maintenanceTier: c.maintenanceTier ?? '',
          usageProfile: c.usageProfile ?? '',
          minPrice: c.minPrice ?? null,
          maxPrice: c.maxPrice ?? null,
          sort: c.sort ?? 'POPULARITY_DESC',
        },
        { emitEvent: false },
      );
    });
  }

  protected submitFilters(): void {
    if (this.form.invalid) {
      return;
    }
    const raw = this.form.getRawValue();
    const current = this.criteria();
    this.filtersChange.emit({
      q: current.q ?? (raw.q?.trim() || undefined),
      brandSlug: raw.brandSlug || undefined,
      transmission: (raw.transmission || undefined) as TransmissionType | undefined,
      maintenanceTier: (raw.maintenanceTier || undefined) as MaintenanceTier | undefined,
      usageProfile: (raw.usageProfile || undefined) as UsageProfile | undefined,
      minPrice: current.minPrice ?? raw.minPrice ?? undefined,
      maxPrice: current.maxPrice ?? raw.maxPrice ?? undefined,
      sort: raw.sort ?? 'POPULARITY_DESC',
    });
  }

  protected clear(): void {
    this.form.reset({
      q: '',
      brandSlug: '',
      transmission: '',
      maintenanceTier: '',
      usageProfile: '',
      minPrice: null,
      maxPrice: null,
      sort: 'POPULARITY_DESC',
    });
    this.filtersReset.emit();
  }
}
