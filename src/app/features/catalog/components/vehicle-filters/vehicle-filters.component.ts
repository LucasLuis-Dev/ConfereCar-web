import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../../../shared/components/atoms/custom-select/custom-select.component';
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
  imports: [ReactiveFormsModule, CustomSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vehicle-filters.component.html',
  styleUrl: './vehicle-filters.component.scss',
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

  protected readonly brandOptions = computed<readonly SelectOption[]>(() => [
    { value: '', label: 'Todas as marcas' },
    ...this.brands().map((b) => ({
      value: b.slug,
      label: b.name,
      badge: String(b.vehicleCount),
    })),
  ]);

  protected readonly transmissionOptions: readonly SelectOption[] = [
    { value: '', label: 'Todos os câmbios' },
    { value: 'MANUAL', label: 'Manual' },
    { value: 'AUTOMATIC', label: 'Automático' },
    { value: 'CVT', label: 'CVT' },
    { value: 'AUTOMATED', label: 'Automatizado' },
  ];

  protected readonly maintenanceOptions: readonly SelectOption[] = [
    { value: '', label: 'Qualquer custo' },
    { value: 'LOW', label: 'Baixa' },
    { value: 'MEDIUM', label: 'Média' },
    { value: 'HIGH', label: 'Alta' },
  ];

  protected readonly usageProfileOptions: readonly SelectOption[] = [
    { value: '', label: 'Qualquer perfil' },
    { value: 'PRIMEIRO_CARRO', label: 'Primeiro carro' },
    { value: 'URBANO', label: 'Urbano' },
    { value: 'ESTRADA', label: 'Estrada' },
    { value: 'FAMILIA', label: 'Família' },
  ];

  protected readonly sortOptions: readonly SelectOption[] = [
    { value: 'POPULARITY_DESC', label: 'Mais relevantes' },
    { value: 'MAINTENANCE_ASC', label: 'Menor manutenção' },
    { value: 'PRICE_ASC', label: 'Menor preço FIPE' },
    { value: 'PRICE_DESC', label: 'Maior preço FIPE' },
  ];

  protected onSelectChange(
    field: 'brandSlug' | 'transmission' | 'maintenanceTier' | 'usageProfile' | 'sort',
    value: string,
  ): void {
    this.form.controls[field].setValue(value as never);
    this.submitFilters();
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
