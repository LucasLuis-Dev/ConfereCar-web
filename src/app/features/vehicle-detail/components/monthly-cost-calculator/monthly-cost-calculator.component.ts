import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '../../../../core/services/toast.service';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../../../shared/components/atoms/custom-select/custom-select.component';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { VehicleDetail } from '../../models/vehicle-detail.model';
import {
  BRAZIL_IPVA_RULES,
  DRIVE_MIX_OPTIONS,
  DriveMix,
  INSURANCE_PROFILE_OPTIONS,
  InsuranceProfile,
  calculateMonthlyCost,
  defaultFuelPriceForType,
} from './monthly-cost-calculator.util';

@Component({
  selector: 'cc-monthly-cost-calculator',
  standalone: true,
  imports: [CustomSelectComponent, BrlCurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './monthly-cost-calculator.component.html',
  styleUrl: './monthly-cost-calculator.component.scss',
})
export class MonthlyCostCalculatorComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly detail = input.required<VehicleDetail>();

  protected readonly stateUf = signal('SP');
  protected readonly kmPerMonth = signal(1000);
  protected readonly driveMix = signal<DriveMix>('MIXED');
  protected readonly insuranceProfile = signal<InsuranceProfile>('STANDARD');
  protected readonly fuelPrice = signal(6.29);
  protected readonly monthlyIncome = signal<number | null>(null);

  protected readonly kmPresets = [500, 1000, 2000] as const;
  protected readonly incomePresets = [
    { label: 'Sem informar', value: null as number | null },
    { label: 'R$ 2.500', value: 2500 },
    { label: 'R$ 4.000', value: 4000 },
    { label: 'R$ 6.000', value: 6000 },
    { label: 'R$ 10.000', value: 10000 },
  ] as const;

  protected readonly driveMixOptions = DRIVE_MIX_OPTIONS;
  protected readonly insuranceOptions = INSURANCE_PROFILE_OPTIONS;

  protected readonly stateOptions: readonly SelectOption[] = BRAZIL_IPVA_RULES.map((rule) => ({
    value: rule.uf,
    label: `${rule.uf} · ${rule.name} (${rule.ratePercent.toString().replace('.', ',')}%)`,
    badge: rule.exemptAgeYears ? `Isento ${rule.exemptAgeYears}a+` : undefined,
  }));

  private fuelPriceManuallyEdited = false;

  constructor() {
    effect(() => {
      const fuelType = this.detail().specs?.fuelType;
      if (!this.fuelPriceManuallyEdited) {
        this.fuelPrice.set(defaultFuelPriceForType(fuelType));
      }
    });
  }

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const rawUf = params.get('uf')?.toUpperCase();
    if (rawUf && BRAZIL_IPVA_RULES.some((r) => r.uf === rawUf)) {
      this.stateUf.set(rawUf);
    }
    const rawKm = Number(params.get('km'));
    if (params.has('km') && !Number.isNaN(rawKm)) {
      this.kmPerMonth.set(Math.min(3000, Math.max(200, Math.round(rawKm))));
    }
    const rawTrajeto = params.get('trajeto')?.toUpperCase();
    if (rawTrajeto === 'URBAN' || rawTrajeto === 'MIXED' || rawTrajeto === 'HIGHWAY') {
      this.driveMix.set(rawTrajeto);
    }
    const rawSeguro = params.get('seguro')?.toUpperCase();
    if (rawSeguro === 'BASIC' || rawSeguro === 'STANDARD' || rawSeguro === 'YOUNG') {
      this.insuranceProfile.set(rawSeguro);
    }
    const rawRenda = Number(params.get('renda'));
    if (params.has('renda') && !Number.isNaN(rawRenda) && rawRenda > 0) {
      this.monthlyIncome.set(Math.round(rawRenda));
    }
  }

  protected copyCalculationLink(): void {
    const queryParams: Record<string, string | number | null> = {
      uf: this.stateUf(),
      km: this.kmPerMonth(),
      trajeto: this.driveMix(),
      seguro: this.insuranceProfile(),
      renda: this.monthlyIncome() ?? null,
    };

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      fragment: 'custo-mensal',
      replaceUrl: true,
    });

    if (this.isBrowser) {
      const search = new URLSearchParams({
        uf: this.stateUf(),
        km: String(this.kmPerMonth()),
        trajeto: this.driveMix(),
        seguro: this.insuranceProfile(),
      });
      if (this.monthlyIncome() !== null) {
        search.set('renda', String(this.monthlyIncome()));
      }
      const url = `${window.location.origin}${window.location.pathname}?${search.toString()}#custo-mensal`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
    }

    this.toast.show('Link do cálculo copiado!', 'success');
  }

  protected readonly vehicleYear = computed(() => {
    const s = this.detail().summary;
    return s.fipeReferenceYear ?? Math.round((s.yearStart + s.yearEnd) / 2);
  });

  protected readonly fuelLabel = computed(() =>
    this.detail().specs?.fuelType === 'DIESEL' ? 'Diesel (R$/L)' : 'Gasolina (R$/L)',
  );

  protected readonly breakdown = computed(() => {
    const d = this.detail();
    const fipePrice = d.fipeReference?.fipePriceBrl ?? d.summary.fipePriceBrl ?? 0;
    const basketPrice = d.maintenanceBasket?.totalMedianBrl ?? d.summary.maintenanceBasketBrl;

    return calculateMonthlyCost({
      fipePriceBrl: fipePrice,
      vehicleYear: this.vehicleYear(),
      urbanKmL: d.realConsumption?.urbanKmL ?? null,
      highwayKmL: d.realConsumption?.highwayKmL ?? null,
      fuelType: d.specs?.fuelType ?? null,
      maintenanceBasketBrl: basketPrice,
      maintenanceTier: d.summary.maintenanceTier,
      stateUf: this.stateUf(),
      kmPerMonth: this.kmPerMonth(),
      driveMix: this.driveMix(),
      fuelPricePerLiter: this.fuelPrice(),
      insuranceProfile: this.insuranceProfile(),
      monthlyIncomeBrl: this.monthlyIncome(),
    });
  });

  protected readonly formattedEffectiveKmL = computed(() =>
    this.breakdown().effectiveKmL.toFixed(1).replace('.', ','),
  );

  protected readonly formattedLiters = computed(() =>
    Math.round(this.breakdown().litersPerMonth).toString(),
  );

  protected readonly formattedRate = computed(() =>
    this.breakdown().ipvaRatePercent.toString().replace('.', ','),
  );

  protected readonly affordabilityTitle = computed(() => {
    switch (this.breakdown().affordabilityStatus) {
      case 'COMFORTABLE':
        return 'Cabe com folga no orçamento';
      case 'ATTENTION':
        return 'Peso moderado no orçamento';
      case 'HEAVY':
        return 'Atenção: compromete boa parte da renda';
      default:
        return '';
    }
  });

  protected readonly affordabilityHint = computed(() => {
    const pct = this.breakdown().incomeRatioPct;
    if (pct === null) return '';
    switch (this.breakdown().affordabilityStatus) {
      case 'COMFORTABLE':
        return `Cerca de ${pct}% da sua renda mensal (ideal até 15%).`;
      case 'ATTENTION':
        return `Cerca de ${pct}% da sua renda mensal. Deixe margem para imprevistos.`;
      case 'HEAVY':
        return `Cerca de ${pct}% da sua renda mensal. Considere um carro mais simples ou menor km.`;
      default:
        return '';
    }
  });

  protected onStateChange(uf: string): void {
    this.stateUf.set(uf);
  }

  protected onKmSliderChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.kmPerMonth.set(value);
    }
  }

  protected onFuelPriceChange(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.replace(',', '.');
    const parsed = Number(raw);
    this.fuelPriceManuallyEdited = true;
    if (!Number.isNaN(parsed) && parsed >= 0) {
      this.fuelPrice.set(parsed);
    }
  }

  protected onIncomeChange(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.trim();
    if (!raw) {
      this.monthlyIncome.set(null);
      return;
    }
    const parsed = Number(raw.replace(',', '.'));
    this.monthlyIncome.set(!Number.isNaN(parsed) && parsed > 0 ? parsed : null);
  }

  protected setIncomePreset(value: number | null): void {
    this.monthlyIncome.set(value);
  }
}
