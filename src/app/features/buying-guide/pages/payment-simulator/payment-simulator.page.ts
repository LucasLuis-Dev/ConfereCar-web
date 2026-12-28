import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';
import { PaymentSimulatorComponent } from '../../components/payment-simulator/payment-simulator.component';

@Component({
  selector: 'cc-payment-simulator-page',
  standalone: true,
  imports: [RouterLink, ScrollRevealDirective, PaymentSimulatorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './payment-simulator.page.html',
  styleUrl: './payment-simulator.page.scss',
})
export class PaymentSimulatorPage implements OnInit {
  private readonly seo = inject(SeoService);

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Simulador: Financiamento vs. Consórcio vs. À Vista | ConfereCar',
      description:
        'Compare o custo total real entre financiamento (Tabela Price), consórcio com reajuste anual e compra à vista antes de fechar parcela de carro usado.',
    });
  }
}
