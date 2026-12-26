import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {
  formatTransmissionLabel,
  toWebpUrl,
} from '../../../../core/utils/formatters.util';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../../../shared/components/atoms/custom-select/custom-select.component';
import { SpinnerComponent } from '../../../../shared/components/atoms/spinner/spinner.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { MaintenanceTierPipe } from '../../../../shared/pipes/maintenance-tier.pipe';
import { VehicleCardSummary } from '../../../catalog/models/catalog.model';
import { getVersionSubtitle, vehicleKey } from '../../models/compare.model';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

@Component({
  selector: 'cc-compare-picker',
  standalone: true,
  imports: [CustomSelectComponent, SpinnerComponent, BrlCurrencyPipe, MaintenanceTierPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './compare-picker.component.html',
  styleUrl: './compare-picker.component.scss',
})
export class ComparePickerComponent {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly open = input<boolean>(false);
  readonly catalog = input<readonly VehicleCardSummary[]>([]);
  readonly loading = input<boolean>(false);
  readonly selectedKeys = input<ReadonlySet<string>>(new Set<string>());
  readonly slotTitle = input<string>('Escolher carro para comparar');

  readonly selectVehicle = output<VehicleCardSummary>();
  readonly closePicker = output<void>();

  protected readonly searchTerm = signal('');
  protected readonly selectedBrand = signal('');

  protected readonly formatTransmission = formatTransmissionLabel;
  protected readonly toWebp = toWebpUrl;
  protected readonly versionSubtitle = getVersionSubtitle;

  protected readonly brandOptions = computed<readonly SelectOption[]>(() => {
    const map = new Map<string, string>();
    for (const v of this.catalog()) {
      map.set(v.brandSlug, v.brandName);
    }
    const sorted = Array.from(map.entries())
      .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
      .map(([value, label]) => ({ value, label }));
    return [{ value: '', label: 'Todas as marcas' }, ...sorted];
  });

  protected readonly filteredAll = computed(() => {
    const q = normalizeText(this.searchTerm());
    const brand = this.selectedBrand();

    return this.catalog().filter((v) => {
      if (brand && v.brandSlug !== brand) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = normalizeText(
        `${v.brandName} ${v.modelName} ${v.displayName} ${v.engineCode ?? ''} ${v.yearStart} ${v.yearEnd}`,
      );
      return haystack.includes(q);
    });
  });

  protected readonly visibleResults = computed(() => this.filteredAll().slice(0, 40));

  constructor() {
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.document.body.style.overflow = this.open() ? 'hidden' : '';
      }
      if (!this.open()) {
        this.searchTerm.set('');
        this.selectedBrand.set('');
      }
    });

    this.destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) {
        this.document.body.style.overflow = '';
      }
    });
  }

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.open()) {
      this.closePicker.emit();
    }
  }

  protected onSearchInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.searchTerm.set(inputEl.value);
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected onBrandChange(value: string): void {
    this.selectedBrand.set(value);
  }

  protected isAlreadySelected(vehicle: VehicleCardSummary): boolean {
    return this.selectedKeys().has(vehicleKey(vehicle.brandSlug, vehicle.generationSlug));
  }

  protected choose(vehicle: VehicleCardSummary): void {
    if (this.isAlreadySelected(vehicle)) {
      return;
    }
    this.selectVehicle.emit(vehicle);
  }

  protected onBackdropClick(): void {
    this.closePicker.emit();
  }
}
