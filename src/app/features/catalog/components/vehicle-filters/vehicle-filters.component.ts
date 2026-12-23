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
        <select formControlName="brandSlug" aria-label="Filtrar por marca" (change)="submitFilters()">
          <option value="">Todas as marcas</option>
          @for (brand of brands(); track brand.id) {
            <option [value]="brand.slug">{{ brand.name }} ({{ brand.vehicleCount }})</option>
          }
        </select>

        <select formControlName="transmission" aria-label="Filtrar por câmbio" (change)="submitFilters()">
          <option value="">Todos os câmbios</option>
          <option value="MANUAL">Manual</option>
          <option value="AUTOMATIC">Automático</option>
          <option value="CVT">CVT</option>
          <option value="AUTOMATED">Automatizado</option>
        </select>

        <select formControlName="maintenanceTier" aria-label="Filtrar por manutenção" (change)="submitFilters()">
          <option value="">Qualquer manutenção</option>
          <option value="LOW">Manutenção baixa</option>
          <option value="MEDIUM">Manutenção média</option>
          <option value="HIGH">Manutenção alta</option>
        </select>

        <select formControlName="usageProfile" aria-label="Filtrar por perfil de uso" (change)="submitFilters()">
          <option value="">Todos os perfis</option>
          <option value="PRIMEIRO_CARRO">Primeiro carro</option>
          <option value="URBANO">Urbano</option>
          <option value="ESTRADA">Estrada</option>
          <option value="FAMILIA">Família</option>
        </select>

        <div class="filterbar__sort">
          <span class="filterbar__sort-label">Ordenar:</span>
          <select formControlName="sort" aria-label="Ordenar resultados" (change)="submitFilters()">
            <option value="POPULARITY_DESC">Mais buscados</option>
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
    }
    .filterbar__controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .filterbar select {
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius-xs);
      background: var(--cc-surface);
      color: var(--cc-text);
      font-family: var(--cc-font-body);
      font-size: 13px;
      font-weight: 600;
      padding: 8px 12px;
      cursor: pointer;
    }
    .filterbar select:focus {
      outline: 2px solid var(--cc-blue-soft);
      border-color: var(--cc-blue-border);
    }
    .filterbar__sort {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding-left: 10px;
      margin-left: 2px;
      border-left: 1px solid var(--cc-border);
    }
    .filterbar__sort-label {
      font-size: 12px;
      font-weight: 700;
      color: var(--cc-text-muted);
      white-space: nowrap;
    }
    @media (max-width: 720px) {
      .filterbar__sort {
        padding-left: 0;
        margin-left: 0;
        border-left: 0;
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
