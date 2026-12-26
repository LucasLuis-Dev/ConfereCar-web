import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';
import {
  CustomSelectComponent,
  SelectOption,
} from '../../../../shared/components/atoms/custom-select/custom-select.component';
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

interface CarEngineLookup {
  readonly id: string;
  readonly model: string;
  readonly yearVersion: string;
  readonly sectionId: string;
  readonly engineCode: string;
  readonly sync: SyncType;
  readonly syncLabel: string;
  readonly summary: string;
  readonly watchout: string;
}

@Component({
  selector: 'cc-engine-guide-page',
  standalone: true,
  imports: [RouterLink, ScrollRevealDirective, CustomSelectComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './engine-guide.page.html',
  styleUrl: './engine-guide.page.scss',
})
export class EngineGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly activeStep = signal('motor-vw');
  protected readonly mobileNavOpen = signal(false);
  protected readonly syncFilter = signal<'ALL' | SyncType>('ALL');
  protected readonly searchQuery = signal('');

  protected readonly selectedModel = signal('Gol');
  protected readonly selectedVersionId = signal('gol-ea111');
  protected readonly finderQuery = signal('');

  protected readonly activeStepLabel = computed(() => {
    const id = this.activeStep();
    const found = this.navSteps.find((s) => s.id === id);
    return found ? `${found.num} · ${found.label}` : '01 · Volkswagen';
  });

  protected readonly carLookups: readonly CarEngineLookup[] = [
    { id: 'gol-ap', model: 'Gol', yearVersion: 'Quadrado / Bola / G3 (1.6, 1.8, 2.0)', sectionId: 'motor-vw', engineCode: 'AP 8V', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Clássico robusto da Volkswagen com peças muito baratas.', watchout: 'Idade do conjunto, vazamentos de óleo e troca preventiva da correia.' },
    { id: 'gol-ea111', model: 'Gol', yearVersion: 'G4 / G5 / G6 (2006 a 2016) 1.0 ou 1.6', sectionId: 'motor-vw', engineCode: 'EA111 8V', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Motor mais comum no Gol usado até 2016; fácil de manter se o óleo sempre foi correto.', watchout: 'Exige óleo na especificação certa para evitar borra, ruído de tuchos e desgaste do comando.' },
    { id: 'gol-ea211', model: 'Gol', yearVersion: '2017 a 2022 (1.0 12V MPI / 1.6 MSI)', sectionId: 'motor-vw', engineCode: 'EA211', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Evolução mais econômica e confiável do EA111, presente na fase final do Gol.', watchout: 'Checar bomba d’água/carcaça plástica e histórico de fluido de arrefecimento.' },
    { id: 'fox-ea111', model: 'Fox', yearVersion: '2004 a 2014 (1.0 e 1.6 8V)', sectionId: 'motor-vw', engineCode: 'EA111 8V', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Bom torque em baixa rotação e manutenção barata.', watchout: 'Histórico de óleo correto e revisão de arrefecimento.' },
    { id: 'fox-ea211', model: 'Fox', yearVersion: '2015 a 2021 (1.0 3 cil. / 1.6 MSI)', sectionId: 'motor-vw', engineCode: 'EA211', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Mais econômico e moderno que o 8V antigo.', watchout: 'Conferir vazamento na bomba d’água e troca preventiva da correia.' },
    { id: 'voyage-ea111', model: 'Voyage', yearVersion: '2009 a 2016 (1.0 e 1.6 8V)', sectionId: 'motor-vw', engineCode: 'EA111 8V', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Sedã prático com mecânica popular da linha VW.', watchout: 'Checar tuchos a frio, histórico de óleo e aditivo no radiador.' },
    { id: 'voyage-ea211', model: 'Voyage', yearVersion: '2017 a 2021 (1.0 MPI / 1.6 MSI)', sectionId: 'motor-vw', engineCode: 'EA211', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Ótimo consumo rodoviário e manutenção previsível.', watchout: 'Bomba d’água e histórico de revisões.' },
    { id: 'polo-ea211', model: 'Polo / Virtus / T-Cross / Nivus', yearVersion: '2018 a 2023 (1.0 MPI / 1.6 MSI / 200 TSI)', sectionId: 'motor-vw', engineCode: 'EA211', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Família moderna com excelente desempenho e eficiência.', watchout: 'Nos TSI, checar óleo norma VW 508.88, bomba d’água e bicos.' },
    { id: 'up-ea211', model: 'up!', yearVersion: '2014 a 2021 (MPI e TSI)', sectionId: 'motor-vw', engineCode: 'EA211 1.0', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Um dos urbanos mais econômicos do Brasil.', watchout: 'Óleo sintético especificado e estado de bicos/velas nos TSI.' },
    { id: 'onix-g1', model: 'Onix / Prisma', yearVersion: '2013 a 2019 (1.0 e 1.4 SPE/4)', sectionId: 'motor-gm', engineCode: 'GM Família I (SPE/4)', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Mecânica super simples, barata e conhecida em qualquer oficina.', watchout: 'Vazamento na junta da tampa de válvulas e troca periódica da correia.' },
    { id: 'onix-g2', model: 'Onix / Tracker', yearVersion: '2020+ (1.0 12V e 1.0/1.2 Turbo)', sectionId: 'motor-gm', engineCode: 'CSS Prime', sync: 'WET_BELT', syncLabel: 'Correia banhada a óleo', summary: 'Muito econômico e confortável, mas exige cuidado rigoroso com lubrificante.', watchout: 'Exige notas fiscais comprovando óleo Dexos 1 Gen 2/3 para não deteriorar a correia.' },
    { id: 'celta-classic', model: 'Celta / Corsa Classic', yearVersion: '2006 a 2016 (1.0 VHC / VHCE)', sectionId: 'motor-gm', engineCode: 'GM Família I', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Um dos conjuntos mais baratos e fáceis de manter do país.', watchout: 'Troca da correia dentada e vazamentos leves de óleo.' },
    { id: 'corsa-astra', model: 'Corsa Hatch / Astra', yearVersion: '2005 a 2012 (1.4 / 2.0 8V)', sectionId: 'motor-gm', engineCode: 'GM Família I / II', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Motores confiáveis e robustos; no Astra 2.0, ótima força.', watchout: 'Consumo mais elevado no 2.0 e junta da tampa de válvulas.' },
    { id: 'cruze-tracker', model: 'Cruze / Tracker antiga', yearVersion: '2012 a 2019 (1.8 / 1.4 Turbo)', sectionId: 'motor-gm', engineCode: 'Ecotec', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Bom desempenho e conforto acima dos compactos.', watchout: 'Trocador de calor e tampa de válvulas (PCV) no 1.8; arrefecimento no 1.4T.' },
    { id: 'fiesta-rocam', model: 'Fiesta / Ka (antigo) / EcoSport', yearVersion: '2003 a 2014 (1.0 e 1.6 8V)', sectionId: 'motor-ford', engineCode: 'Zetec Rocam', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Não usa correia dentada e tem mecânica bem resistente.', watchout: 'Arrefecimento crítico: carcaça da válvula termostática plástica trinca e vaza.' },
    { id: 'new-fiesta-sigma', model: 'New Fiesta / Ka 1.5 / EcoSport 1.6', yearVersion: '2013 a 2017 (1.5 e 1.6 16V)', sectionId: 'motor-ford', engineCode: 'Sigma 16V', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Bom desempenho e eficiência; priorize câmbio manual.', watchout: 'Correia dentada preventiva, bomba d’água e evitar PowerShift.' },
    { id: 'ka-dragon', model: 'Ka (novo) / EcoSport 1.5', yearVersion: '2015 a 2021 (1.0 e 1.5 3 cil.)', sectionId: 'motor-ford', engineCode: 'Ti-VCT / Dragon', sync: 'WET_BELT', syncLabel: 'Correia banhada a óleo', summary: 'Muito econômico na cidade e ágil.', watchout: 'Exige óleo 5W-20 norma Ford para preservar a correia banhada a óleo.' },
    { id: 'fusion-duratec', model: 'Fusion 2.5 / Ranger 2.5', yearVersion: '2013 a 2018 (2.5 Flex)', sectionId: 'motor-ford', engineCode: 'Duratec 2.5', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Muito mais confiável e simples de manter que o 2.0 EcoBoost.', watchout: 'Consumo urbano alto e troca preventiva de fluido de câmbio.' },
    { id: 'sandero-d4d', model: 'Sandero / Logan / Clio', yearVersion: '2009 a 2016 (1.0 16V)', sectionId: 'motor-renault', engineCode: 'D4D 1.0 16V', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Econômico e resistente para primeiro carro.', watchout: 'Regulagem de válvulas, bobina e troca de correia dentada.' },
    { id: 'sandero-k4m', model: 'Sandero / Logan / Duster', yearVersion: '2012 a 2016 (1.6 8V ou 16V)', sectionId: 'motor-renault', engineCode: 'K7M / K4M', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Motores fortes e muito robustos para uso diário.', watchout: 'Troca correta da correia com bomba d’água e bobinas no K4M.' },
    { id: 'sandero-sce', model: 'Kwid / Sandero / Logan / Duster / Oroch', yearVersion: '2017+ (1.0 12V ou 1.6 16V)', sectionId: 'motor-renault', engineCode: 'SCe', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Mais econômico e livre da troca de correia dentada.', watchout: 'Conferir vazamento leve em retentores/cárter e óleo correto.' },
    { id: 'uno-palio-fire', model: 'Uno / Palio / Siena / Strada / Mobi', yearVersion: '2009 a 2022 (1.0 e 1.4 8V)', sectionId: 'motor-fiat', engineCode: 'Fire / Fire Evo', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Referência de manutenção barata no Brasil.', watchout: 'Junta da tampa de válvulas, aditivo no radiador e troca da correia.' },
    { id: 'argo-cronos-firefly', model: 'Argo / Cronos / Pulse / Strada', yearVersion: '2018+ (1.0 6V, 1.3 8V e T200)', sectionId: 'motor-fiat', engineCode: 'Firefly / GSE', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Econômicos e modernos, com corrente de comando.', watchout: 'Óleo 0W-20/0W-30 no prazo e checar nível de óleo em T200 iniciais.' },
    { id: 'punto-etorq', model: 'Punto / Grand Siena / Renegade / Toro', yearVersion: '2013 a 2020 (1.6 e 1.8 16V)', sectionId: 'motor-fiat', engineCode: 'E.torQ', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Durável no uso manual; atenção redobrada nas automáticas.', watchout: 'Nos automáticos AT6 (Toro/Renegade/Compass), conferir trocador de calor.' },
    { id: 'honda-fit-civic', model: 'Fit / City / Civic / HR-V / CR-V', yearVersion: '2009 a 2018 (1.4, 1.5, 1.8, 2.0)', sectionId: 'motor-japoneses', engineCode: 'i-VTEC (L / R)', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Altíssima confiabilidade mecânica quando revisado.', watchout: 'Regulagem de válvulas, coxim hidráulico (Civic) e fluido CVT/AT correto.' },
    { id: 'toyota-corolla-etios', model: 'Corolla / Etios / Yaris / RAV4', yearVersion: '2012 a 2020 (1.3, 1.5, 2.0)', sectionId: 'motor-japoneses', engineCode: 'VVT-i (NR / ZR)', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Tranquilidade mecânica e revenda referência.', watchout: 'Histórico de óleo no prazo e fluido de câmbio em dia.' },
    { id: 'nissan-march-kicks', model: 'March / Versa / Kicks / Sentra', yearVersion: '2012 a 2019 (1.0, 1.6, 2.0)', sectionId: 'motor-japoneses', engineCode: 'HR10 / HR16 / MR20', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Econômicos, confiáveis e com corrente de comando.', watchout: 'Coxins do motor e troca preventiva do fluido CVT.' },
    { id: 'hb20-creta', model: 'HB20 / Creta', yearVersion: '2013 a 2022 (1.0 Kappa / 1.6 Gamma)', sectionId: 'motor-coreanos-franceses', engineCode: 'Kappa / Gamma', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Muito confiáveis e fáceis de revender.', watchout: 'Bobinas individuais, catalisador e suspensão traseira firme.' },
    { id: 'ix35-sportage', model: 'ix35 / Sportage / Tucson', yearVersion: '2012 a 2018 (2.0 16V)', sectionId: 'motor-coreanos-franceses', engineCode: 'Beta II / Nu 2.0', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'SUVs familiares confiáveis e previsíveis.', watchout: 'Óleo sintético correto (Nu) e correia dentada na Tucson antiga.' },
    { id: 'psa-ec5', model: '208 / 2008 / C3 / 308', yearVersion: '2013 a 2020 (1.6 16V manual)', sectionId: 'motor-coreanos-franceses', engineCode: 'EC5 / TU5 1.6', sync: 'BELT', syncLabel: 'Correia dentada', summary: 'Motor 1.6 muito robusto; excelente custo-benefício.', watchout: 'Prefira sempre 1.6 manual (fuja do 1.4/1.5 descuidado e câmbio AL4).' },
    { id: 'psa-thp', model: 'C4 Lounge / 308 / 2008 THP', yearVersion: '2015 a 2018 (1.6 Turbo Flex)', sectionId: 'motor-coreanos-franceses', engineCode: 'THP 1.6 Flex', sync: 'CHAIN', syncLabel: 'Corrente de comando', summary: 'Desempenho forte com câmbio Aisin AT6 na fase Flex corrigida.', watchout: 'Evite THP antigo mono gasolina (2014); confira tampa de válvulas e bomba de alta.' },
  ];

  protected readonly modelOptions = computed<readonly SelectOption[]>(() => {
    const models = Array.from(new Set(this.carLookups.map((item) => item.model)));
    return models.map((model) => ({ value: model, label: model }));
  });

  protected readonly versionOptions = computed<readonly SelectOption[]>(() =>
    this.carLookups
      .filter((item) => item.model === this.selectedModel())
      .map((item) => ({ value: item.id, label: item.yearVersion })),
  );

  protected readonly matchedLookup = computed<CarEngineLookup | null>(() => {
    const q = this.finderQuery().trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      const hit = this.carLookups.find((item) => {
        const hay = `${item.model} ${item.yearVersion} ${item.engineCode} ${item.summary}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      });
      if (hit) {
        return hit;
      }
      return this.carLookups.find((item) =>
        `${item.model} ${item.yearVersion} ${item.engineCode}`.toLowerCase().includes(q),
      ) ?? null;
    }
    return this.carLookups.find((item) => item.id === this.selectedVersionId()) ?? null;
  });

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
    this.mobileNavOpen.set(false);
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected onModelSelect(model: string): void {
    this.finderQuery.set('');
    this.selectedModel.set(model);
    const first = this.carLookups.find((item) => item.model === model);
    if (first) {
      this.selectedVersionId.set(first.id);
    }
  }

  protected onVersionSelect(versionId: string): void {
    this.finderQuery.set('');
    this.selectedVersionId.set(versionId);
  }

  protected onFinderQueryChange(event: Event): void {
    this.finderQuery.set((event.target as HTMLInputElement).value);
  }

  protected onSearchChange(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }
}
