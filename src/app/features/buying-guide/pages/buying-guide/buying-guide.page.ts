import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { BrlCurrencyPipe } from '../../../../shared/pipes/brl-currency.pipe';
import { PaymentSimulatorComponent } from '../../components/payment-simulator/payment-simulator.component';

interface NavStep {
  readonly id: string;
  readonly num: string;
  readonly label: string;
}

interface SourceVideo {
  readonly id: string;
  readonly title: string;
  readonly channel: string;
  readonly url: string;
}

@Component({
  selector: 'cc-buying-guide-page',
  standalone: true,
  imports: [RouterLink, BrlCurrencyPipe, ScrollRevealDirective, PaymentSimulatorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './buying-guide.page.html',
  styleUrl: './buying-guide.page.scss',
})
export class BuyingGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly activeStep = signal('etapa-01');
  protected readonly mobileNavOpen = signal(false);

  protected readonly activeStepLabel = computed(() => {
    const id = this.activeStep();
    if (id === 'fontes') {
      return 'Vídeos e créditos';
    }
    const found = this.navSteps.find((s) => s.id === id);
    return found ? `${found.num} · ${found.label}` : '01 · Planejamento e orçamento';
  });

  protected readonly cashPresets = [
    { value: 15000, label: 'R$ 15 mil' },
    { value: 20000, label: 'R$ 20 mil' },
    { value: 40000, label: 'R$ 40 mil' },
    { value: 60000, label: 'R$ 60 mil' },
    { value: 80000, label: 'R$ 80 mil' },
  ] as const;

  protected readonly availableCash = signal(40000);
  protected readonly docReserve = computed(() => Math.round(this.availableCash() * 0.03));
  protected readonly maintenanceReserve = computed(() => Math.round(this.availableCash() * 0.07));
  protected readonly carPriceCeiling = computed(() =>
    Math.max(0, this.availableCash() - this.docReserve() - this.maintenanceReserve()),
  );

  protected readonly downPaymentOptions = [0, 20, 30, 40] as const;
  protected readonly termOptions = [36, 48, 60] as const;

  protected readonly simCarPrice = signal(45000);
  protected readonly simDownPaymentPct = signal(20);
  protected readonly simMonths = signal(48);

  protected readonly downPaymentAmount = computed(() =>
    Math.round(this.simCarPrice() * (this.simDownPaymentPct() / 100)),
  );
  protected readonly financedPrincipal = computed(() =>
    Math.max(0, this.simCarPrice() - this.downPaymentAmount()),
  );
  protected readonly financingMonthly = computed(() => {
    const principal = this.financedPrincipal();
    if (principal === 0) {
      return 0;
    }
    const r = 0.0199;
    const n = this.simMonths();
    return Math.round((principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1));
  });
  protected readonly financingTotal = computed(
    () => this.downPaymentAmount() + this.financingMonthly() * this.simMonths(),
  );
  protected readonly financingExtra = computed(() =>
    Math.max(0, this.financingTotal() - this.simCarPrice()),
  );

  protected readonly consortiumTotal = computed(() => Math.round(this.simCarPrice() * 1.2));
  protected readonly consortiumMonthly = computed(() =>
    Math.round(this.consortiumTotal() / this.simMonths()),
  );
  protected readonly consortiumExtra = computed(() => this.consortiumTotal() - this.simCarPrice());

  protected readonly navSteps: readonly NavStep[] = [
    { id: 'etapa-01', num: '01', label: 'Planejamento e orçamento' },
    { id: 'etapa-02', num: '02', label: 'Formas de pagamento' },
    { id: 'etapa-03', num: '03', label: 'Tipos de câmbio' },
    { id: 'etapa-04', num: '04', label: 'Economias e erros' },
    { id: 'etapa-05', num: '05', label: 'Pesquisa e Tabela FIPE' },
    { id: 'etapa-06', num: '06', label: 'Armadilhas nos anúncios' },
    { id: 'etapa-07', num: '07', label: 'Vistoria presencial' },
    { id: 'etapa-08', num: '08', label: 'Transferência e revisão' },
  ];

  protected readonly sourceVideos: readonly SourceVideo[] = [
    {
      id: 'UsMnP3VKmJE',
      title: 'Compra de usados: da decisão à transferência',
      channel: 'Carro de Review',
      url: 'https://youtu.be/UsMnP3VKmJE',
    },
    {
      id: 'MKU-ISC31AA',
      title: 'Como garimpar carros no Marketplace',
      channel: 'Carro de Review',
      url: 'https://youtu.be/MKU-ISC31AA',
    },
    {
      id: 'rQj6ooKC0sc',
      title: 'Entenda os tipos de câmbio',
      channel: 'Leia o Anúncio Até o Final',
      url: 'https://youtu.be/rQj6ooKC0sc',
    },
    {
      id: 'reHYuBjJieQ',
      title: 'Essa economia é inteligente ou burra?',
      channel: 'Leia o Anúncio Até o Final',
      url: 'https://youtu.be/reHYuBjJieQ',
    },
    {
      id: 'fwZDLywMTIk',
      title: 'O maior erro que você pode cometer comprando carro',
      channel: 'Leia o Anúncio Até o Final',
      url: 'https://youtu.be/fwZDLywMTIk',
    },
  ];

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Guia de compra de carro usado | ConfereCar',
      description:
        'Do orçamento à transferência: guia em 8 etapas baseado nos canais Carro de Review e Leia o Anúncio Até o Final.',
    });
  }

  protected scrollTo(id: string): void {
    this.activeStep.set(id);
    this.mobileNavOpen.set(false);
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected onAvailableCashChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.availableCash.set(value);
    }
  }

  protected onSimCarPriceChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.simCarPrice.set(value);
    }
  }
}
