import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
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
    <form class="filters cc-card" [formGroup]="form" (ngSubmit)="submitFilters()" novalidate>
      <div class="filters__grid">
        <label class="filters__field">
          <span>Buscar modelo ou motor</span>
          <input type="search" formControlName="q" placeholder="Ex.: Sandero, D4D, Civic" />
        </label>

        <label class="filters__field">
          <span>Marca</span>
          <select formControlName="brandSlug">
            <option value="">Todas as marcas</option>
            @for (brand of brands(); track brand.id) {
              <option [value]="brand.slug">{{ brand.name }} ({{ brand.vehicleCount }})</option>
            }
          </select>
        </label>

        <label class="filters__field">
          <span>Câmbio</span>
          <select formControlName="transmission">
            <option value="">Todos</option>
            <option value="MANUAL">Manual</option>
            <option value="AUTOMATIC">Automático</option>
            <option value="CVT">CVT</option>
            <option value="AUTOMATED">Automatizado</option>
          </select>
        </label>

        <label class="filters__field">
          <span>Custo de manutenção</span>
          <select formControlName="maintenanceTier">
            <option value="">Qualquer</option>
            <option value="LOW">Baixa</option>
            <option value="MEDIUM">Média</option>
            <option value="HIGH">Alta</option>
          </select>
        </label>

        <label class="filters__field">
          <span>Perfil de uso</span>
          <select formControlName="usageProfile">
            <option value="">Todos os perfis</option>
            <option value="PRIMEIRO_CARRO">Primeiro carro</option>
            <option value="URBANO">Urbano</option>
            <option value="ESTRADA">Estrada</option>
            <option value="FAMILIA">Família</option>
          </select>
        </label>

        <label class="filters__field">
          <span>Preço mínimo (R$)</span>
          <input type="number" formControlName="minPrice" min="0" step="1000" placeholder="25000" />
        </label>

        <label class="filters__field">
          <span>Preço máximo (R$)</span>
          <input type="number" formControlName="maxPrice" min="0" step="1000" placeholder="70000" />
        </label>

        <label class="filters__field">
          <span>Ordenar por</span>
          <select formControlName="sort">
            <option value="POPULARITY_DESC">Mais procurados</option>
            <option value="PRICE_ASC">Menor preço FIPE</option>
            <option value="PRICE_DESC">Maior preço FIPE</option>
            <option value="MAINTENANCE_ASC">Menor cesta de peças</option>
          </select>
        </label>
      </div>

      @if (form.hasError('invalidPriceRange')) {
        <p class="filters__error" role="alert">
          O preço mínimo não pode ser maior que o preço máximo.
        </p>
      }

      <div class="filters__actions">
        <button type="button" class="cc-btn cc-btn-outline" (click)="clear()">Limpar filtros</button>
        <button type="submit" class="cc-btn cc-btn-primary" [disabled]="form.invalid">
          Aplicar filtros
        </button>
      </div>
    </form>
  `,
  styles: `
    .filters {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .filters__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
      gap: 0.875rem;
    }
    .filters__field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--cc-text-muted);
    }
    .filters__field input,
    .filters__field select {
      border: 1px solid var(--cc-border);
      border-radius: var(--cc-radius-sm);
      padding: 0.55rem 0.75rem;
      font-size: 0.9375rem;
      color: var(--cc-text);
      background: var(--cc-surface);
    }
    .filters__field input:focus,
    .filters__field select:focus {
      outline: 2px solid var(--cc-primary-soft);
      border-color: var(--cc-primary);
    }
    .filters__error {
      margin: 0;
      font-size: 0.875rem;
      color: var(--cc-danger);
      font-weight: 600;
    }
    .filters__actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.625rem;
      flex-wrap: wrap;
    }
  `,
})
export class VehicleFiltersComponent {
  private readonly fb = inject(FormBuilder);

  readonly brands = input<readonly BrandSummary[]>([]);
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

  protected submitFilters(): void {
    if (this.form.invalid) {
      return;
    }
    const raw = this.form.getRawValue();
    this.filtersChange.emit({
      q: raw.q?.trim() || undefined,
      brandSlug: raw.brandSlug || undefined,
      transmission: (raw.transmission || undefined) as TransmissionType | undefined,
      maintenanceTier: (raw.maintenanceTier || undefined) as MaintenanceTier | undefined,
      usageProfile: (raw.usageProfile || undefined) as UsageProfile | undefined,
      minPrice: raw.minPrice ?? undefined,
      maxPrice: raw.maxPrice ?? undefined,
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
