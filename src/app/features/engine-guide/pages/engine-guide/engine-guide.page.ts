import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import { ScrollRevealDirective } from '../../../../shared/directives/scroll-reveal.directive';

type SyncType = 'CHAIN' | 'BELT' | 'WET_BELT';

interface NavStep {
  readonly id: string;
  readonly num: string;
  readonly label: string;
}

interface EngineRow {
  readonly id: string;
  readonly code: string;
  readonly brand: string;
  readonly sync: SyncType;
  readonly syncLabel: string;
  readonly models: string;
  readonly watchout: string;
}

@Component({
  selector: 'cc-engine-guide-page',
  standalone: true,
  imports: [RouterLink, ScrollRevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './engine-guide.page.html',
  styleUrl: './engine-guide.page.scss',
})
export class EngineGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly activeStep = signal('motor-vw');
  protected readonly syncFilter = signal<'ALL' | SyncType>('ALL');
  protected readonly searchQuery = signal('');

  protected readonly navSteps: readonly NavStep[] = [
    { id: 'motor-vw', num: '01', label: 'Volkswagen (AP, EA111, EA113 e EA211)' },
    { id: 'motor-ford', num: '02', label: 'Ford (Rocam, Sigma, Dragon e Duratec)' },
    { id: 'motor-renault', num: '03', label: 'Renault (D4D, K7M, K4M e SCe)' },
    { id: 'motor-gm', num: '04', label: 'Chevrolet GM (Família I, II, Ecotec e CSS)' },
    { id: 'motor-fiat', num: '05', label: 'Fiat (Fiasa, Fire, E.torQ e Firefly)' },
    { id: 'motor-japoneses', num: '06', label: 'Honda, Toyota e Nissan' },
    { id: 'motor-coreanos-franceses', num: '07', label: 'Hyundai/Kia e PSA' },
    { id: 'comparativo-rapido', num: '08', label: 'Comparativo rápido' },
  ];

  protected readonly allEngines: readonly EngineRow[] = [
    {
      id: 'vw-ap',
      code: 'AP (1.6, 1.8 e 2.0 8V)',
      brand: 'Volkswagen',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Gol Quadrado/Bola/G3, Parati, Saveiro, Santana',
      watchout: 'Idade do conjunto, vazamentos de óleo, injeção antiga e correia dentada.',
    },
    {
      id: 'ea111',
      code: 'EA111 (1.0 e 1.6 8V)',
      brand: 'Volkswagen',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Gol G4/G5/G6, Fox, Voyage, Saveiro, Polo antigo, Golf 1.6',
      watchout: 'Sensível a óleo fora da especificação (risco de borra, tuchos e comando).',
    },
    {
      id: 'ea113',
      code: 'EA113 (2.0 8V aspirado)',
      brand: 'Volkswagen',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Jetta 2.0, Golf 2.0, Bora, New Beetle',
      watchout: 'Consumo elevado na cidade, bobina/cabos e troca preventiva da correia.',
    },
    {
      id: 'ea211',
      code: 'EA211 (1.0 MPI, 1.6 MSI e TSI)',
      brand: 'Volkswagen',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Gol 2017+, up!, Fox, Polo, Virtus, Nivus, T-Cross',
      watchout: 'Confira bomba d’água/carcaça plástica, óleo sintético e bicos nos TSI.',
    },
    {
      id: 'zetec-rocam',
      code: 'Zetec Rocam (1.0 e 1.6 8V)',
      brand: 'Ford',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Fiesta, Ka, EcoSport, Focus antigos, Courier',
      watchout: 'Arrefecimento crítico: carcaça da válvula termostática plástica trinca e vaza.',
    },
    {
      id: 'sigma',
      code: 'Sigma (1.5 e 1.6 16V)',
      brand: 'Ford',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'New Fiesta, Ka 1.5 4 cil., Focus 1.6, EcoSport 1.6',
      watchout: 'Troca preventiva da correia/esticador, bomba d’água e coxins do motor.',
    },
    {
      id: 'ford-tivct-dragon',
      code: 'Ti-VCT / Dragon (1.0 e 1.5 3 cil.)',
      brand: 'Ford',
      sync: 'WET_BELT',
      syncLabel: 'Correia banhada a óleo',
      models: 'Ka 1.0 (2015+), Ka e EcoSport 1.5 Dragon (2018+)',
      watchout: 'Exige óleo 5W-20 norma Ford para não deteriorar a correia banhada a óleo.',
    },
    {
      id: 'ford-duratec',
      code: 'Duratec (2.0 16V)',
      brand: 'Ford',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Focus 2.0, EcoSport 2.0, Fusion antigo',
      watchout: 'Consumo mais elevado, coxim hidráulico e manutenção de bicos/TBI.',
    },
    {
      id: 'd4d',
      code: 'D4D (1.0 16V)',
      brand: 'Renault',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Clio, Sandero, Logan, Symbol, Kangoo, Twingo',
      watchout: 'Regulagem mecânica de válvulas, bobina e vazamento na tampa de válvulas.',
    },
    {
      id: 'k7m',
      code: 'K7M (1.6 8V)',
      brand: 'Renault',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Sandero, Logan, Mégane, Scénic, Clio antigos',
      watchout: 'Ajuste periódico de válvulas e troca de correia dentada com bomba d’água.',
    },
    {
      id: 'k4m',
      code: 'K4M (1.6 16V)',
      brand: 'Renault',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Sandero, Logan, Duster, Mégane, Scénic, Symbol',
      watchout: 'Bobinas individuais sensíveis à umidade e fasagem correta na troca da correia.',
    },
    {
      id: 'sce',
      code: 'SCe (1.0 12V e 1.6 16V)',
      brand: 'Renault',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Kwid, Sandero, Logan, Duster, Captur, Stepway (2017+)',
      watchout: 'Cheque eventuais vazamentos em retentores/cárter e histórico de óleo correto.',
    },
    {
      id: 'gm-familia-1',
      code: 'Família I (1.0, 1.4 e 1.8 8V)',
      brand: 'Chevrolet GM',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Celta, Corsa Classic, Prisma, Onix G1, Cobalt, Spin, Montana, Meriva',
      watchout: 'Correia dentada preventiva e vazamento clássico na junta da tampa de válvulas.',
    },
    {
      id: 'gm-familia-2',
      code: 'Família II (1.8 e 2.0 8V/16V)',
      brand: 'Chevrolet GM',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Astra, Vectra, Zafira, Kadett, Monza, S10/Blazer antigas',
      watchout: 'Consumo elevado, vazamentos de óleo e atenção extra à correia nas versões 16V.',
    },
    {
      id: 'gm-ecotec',
      code: 'Ecotec (1.4T, 1.6 e 1.8 16V)',
      brand: 'Chevrolet GM',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Cruze, Sonic, Tracker',
      watchout: 'Trocador de calor e tampa de válvulas (PCV) no 1.6/1.8; arrefecimento no 1.4T.',
    },
    {
      id: 'gm-css-prime',
      code: 'CSS Prime (1.0 12V e Turbo)',
      brand: 'Chevrolet GM',
      sync: 'WET_BELT',
      syncLabel: 'Correia banhada a óleo',
      models: 'Onix/Onix Plus (2020+), Tracker 1.0/1.2 Turbo',
      watchout: 'Exige óleo Dexos 1 Gen 2/3 para não degradar a correia banhada a óleo.',
    },
    {
      id: 'fiat-fiasa',
      code: 'Fiasa (1.0 e 1.5 8V)',
      brand: 'Fiat',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Uno Mille antigo, Palio 1ª ger., Fiorino, Siena antigos',
      watchout: 'Idade elevada dos veículos, ferrugem no arrefecimento e troca da correia.',
    },
    {
      id: 'fire',
      code: 'Fire / Fire Evo (1.0 e 1.4 8V)',
      brand: 'Fiat',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: 'Uno, Palio, Siena, Strada, Punto 1.4, Mobi, Argo (1.0/1.4)',
      watchout: 'Junta da tampa de válvulas, aditivo no arrefecimento e troca da correia.',
    },
    {
      id: 'etorq',
      code: 'E.torQ (1.6 e 1.8 16V)',
      brand: 'Fiat',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Punto, Palio Sporting, Grand Siena, Bravo, Idea, Renegade 1.8, Toro 1.8',
      watchout: 'Consumo mais alto no 1.8, coxins e trocador de calor nos automáticos.',
    },
    {
      id: 'fiat-firefly',
      code: 'Firefly (1.0 6V e 1.3 8V)',
      brand: 'Fiat',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Argo, Cronos, Uno (2017+), Mobi Drive, Strada, Pulse',
      watchout: 'Trocas de óleo no prazo (0W-20) e pequenos vazamentos em retentores/tampa.',
    },
    {
      id: 'honda-l-r',
      code: 'L13/L15 e R18/R20 (i-DSI / i-VTEC)',
      brand: 'Honda',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Fit, City, Civic (G8–G10), HR-V, WR-V',
      watchout: 'Regulagem de válvulas, coxim hidráulico (Civic) e bobinas nos i-DSI antigos.',
    },
    {
      id: 'toyota-vvti',
      code: '1ZZ/3ZR e 1NR/2NR (VVT-i)',
      brand: 'Toyota',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Corolla, Fielder, Etios, Yaris',
      watchout: 'Histórico de óleo no prazo e eventual consumo de óleo em 1ZZ muito rodados.',
    },
    {
      id: 'nissan-hr',
      code: 'HR10 e HR16 (1.0 e 1.6)',
      brand: 'Nissan',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'March, Versa, Kicks, Livina',
      watchout: 'Coxins do motor e acesso mais trabalhoso às velas em alguns anos.',
    },
    {
      id: 'nissan-mr',
      code: 'MR18 e MR20 (1.8 e 2.0 16V)',
      brand: 'Nissan',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Tiida, Sentra, Livina 1.8',
      watchout: 'Desgaste de coxins, sistema de arrefecimento e velas de irídio.',
    },
    {
      id: 'hyundai-kia',
      code: 'Kappa 1.0 e Gamma 1.6',
      brand: 'Hyundai / Kia',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'HB20, Picanto, Cerato, Soul, Rio, Creta 1.6',
      watchout: 'Catalisador sensível a combustível ruim, bobinas individuais e arrefecimento.',
    },
    {
      id: 'hyundai-nu',
      code: 'Nu (2.0 16V)',
      brand: 'Hyundai / Kia',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'Elantra, i30, ix35, Creta 2.0, Tucson',
      watchout: 'Exige óleo sintético correto no prazo para evitar ruído em tuchos/comando.',
    },
    {
      id: 'psa-tu-ec5',
      code: 'TU4 (1.4 8V) vs. TU5/EC5 (1.6 16V)',
      brand: 'Peugeot / Citroën',
      sync: 'BELT',
      syncLabel: 'Correia dentada',
      models: '206, 207, 208, C3, Aircross, C4, 2008',
      watchout: 'No 1.4 8V, atenção redobrada à junta do cabeçote; o 1.6 16V é bem mais robusto.',
    },
    {
      id: 'psa-thp',
      code: 'THP (1.6 16V Turbo)',
      brand: 'Peugeot / Citroën',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: '208 GT, 308, 408, 2008, 3008, C4 Lounge, DS3',
      watchout: 'Prefira o THP Flex (2015+); o Mono antigo sofre com bomba de alta e corrente.',
    },
  ];

  protected readonly filteredEngines = computed(() => {
    const sync = this.syncFilter();
    const query = this.searchQuery().trim().toLowerCase();

    return this.allEngines.filter((engine) => {
      if (sync !== 'ALL' && engine.sync !== sync) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = `${engine.code} ${engine.brand} ${engine.models} ${engine.watchout}`.toLowerCase();
      return haystack.includes(query);
    });
  });

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Guia de motores mais usados no Brasil | ConfereCar',
      description:
        'Conheça 28 famílias de motores comuns no Brasil (AP, EA111, EA211, Zetec Rocam, Dragon, D4D, K7M, K4M, Família I e II GM, CSS Prime, Fire, Firefly, E.torQ, HR16, THP e mais).',
    });
  }

  protected scrollTo(id: string): void {
    this.activeStep.set(id);
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected onSearchChange(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }
}
