import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../../../shared/components/atoms/custom-select/custom-select.component';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import {
  ALL_TRANSMISSIONS,
  CAR_TRANSMISSION_LOOKUPS,
  CarTransmissionLookup,
  TRANSMISSION_NAV_STEPS,
  TRANSMISSION_SECTIONS,
  TransmissionVerdict,
} from '../../models/transmission-guide.model';

@Component({
  selector: 'cc-transmission-guide-page',
  standalone: true,
  imports: [RouterLink, ScrollRevealDirective, CustomSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './transmission-guide.page.html',
  styleUrl: './transmission-guide.page.scss',
})
export class TransmissionGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly navSteps = TRANSMISSION_NAV_STEPS;
  protected readonly sections = TRANSMISSION_SECTIONS;
  protected readonly allTransmissions = ALL_TRANSMISSIONS;

  protected readonly activeStep = signal('cambios-evitar');
  protected readonly mobileNavOpen = signal(false);
  protected readonly verdictFilter = signal<'ALL' | TransmissionVerdict>('ALL');
  protected readonly tableQuery = signal('');

  protected readonly selectedModel = signal('New Fiesta / Focus / EcoSport');
  protected readonly selectedVersionId = signal('fiesta-ps');
  protected readonly finderQuery = signal('');

  protected readonly activeStepLabel = computed(() => {
    const found = this.navSteps.find((s) => s.id === this.activeStep());
    return found ? `${found.num} · ${found.label}` : '01 · Automatizados (Evitar)';
  });

  protected readonly modelOptions = computed<readonly SelectOption[]>(() => {
    const models = Array.from(new Set(CAR_TRANSMISSION_LOOKUPS.map((i) => i.model)));
    return models.map((model) => ({ value: model, label: model }));
  });

  protected readonly versionOptions = computed<readonly SelectOption[]>(() =>
    CAR_TRANSMISSION_LOOKUPS.filter((i) => i.model === this.selectedModel()).map((i) => ({
      value: i.id,
      label: i.yearVersion,
    })),
  );

  protected readonly matchedLookup = computed<CarTransmissionLookup | null>(() => {
    const q = this.finderQuery().trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      const hit = CAR_TRANSMISSION_LOOKUPS.find((item) => {
        const hay = `${item.model} ${item.yearVersion} ${item.transmissionName} ${item.summary}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      });
      if (hit) {
        return hit;
      }
      return null;
    }
    return CAR_TRANSMISSION_LOOKUPS.find((i) => i.id === this.selectedVersionId()) ?? null;
  });

  protected readonly filteredTableRows = computed(() => {
    const verdict = this.verdictFilter();
    const q = this.tableQuery().trim().toLowerCase();

    return this.allTransmissions.filter((item) => {
      if (verdict !== 'ALL' && item.verdict !== verdict) {
        return false;
      }
      if (!q) {
        return true;
      }
      return `${item.name} ${item.typeLabel} ${item.models} ${item.risks}`.toLowerCase().includes(q);
    });
  });

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Guia de câmbios: quais comprar e quais evitar | ConfereCar',
      description:
        'Entenda os câmbios automáticos, automatizados, CVT e manuais mais usados no Brasil: PowerShift, Dualogic, I-Motion, Easy\'R, AL4, Aisin AT6 e CVT com custos de reparo e troca de fluido.',
    });
  }

  protected scrollTo(id: string): void {
    this.activeStep.set(id);
    this.mobileNavOpen.set(false);
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected onModelSelect(model: string): void {
    this.selectedModel.set(model);
    this.finderQuery.set('');
    const first = CAR_TRANSMISSION_LOOKUPS.find((i) => i.model === model);
    if (first) {
      this.selectedVersionId.set(first.id);
    }
  }

  protected onVersionSelect(id: string): void {
    this.selectedVersionId.set(id);
    this.finderQuery.set('');
  }

  protected onFinderQueryChange(event: Event): void {
    this.finderQuery.set((event.target as HTMLInputElement).value);
  }

  protected onTableQueryChange(event: Event): void {
    this.tableQuery.set((event.target as HTMLInputElement).value);
  }
}
