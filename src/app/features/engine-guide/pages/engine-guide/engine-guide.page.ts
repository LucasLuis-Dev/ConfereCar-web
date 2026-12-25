import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';

type SyncType = 'CHAIN' | 'BELT';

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
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-detail-page">
      <div class="cc-container cc-page-pad">
        <nav class="cc-breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/">Descobrir</a>
          <span>›</span>
          <strong>Guia de motores</strong>
        </nav>

        <header class="cc-guide-hero">
          <div class="cc-guide-hero__main">
            <span class="cc-guide-hero__eyebrow">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3" />
                <path d="M12 19v3" />
                <path d="m4.93 4.93 2.12 2.12" />
                <path d="m16.95 16.95 2.12 2.12" />
                <path d="M2 12h3" />
                <path d="M19 12h3" />
                <path d="m4.93 19.07 2.12-2.12" />
                <path d="m16.95 7.05 2.12-2.12" />
              </svg>
              Guia de motores
            </span>
            <h1>
              Os motores mais comuns
              <span class="cc-guide-hero__accent">nos usados do Brasil.</span>
            </h1>
            <p class="cc-guide-hero__lead">
              Entenda as famílias de motor que equipam os carros mais negociados do mercado, seus
              pontos fortes, defeitos crônicos e o que conferir antes de comprar.
            </p>
            <div class="cc-guide-hero__actions">
              <button type="button" class="cc-guide-hero__btn-mint" (click)="scrollTo('motor-vw')">
                Explorar famílias →
              </button>
              <button type="button" class="cc-guide-hero__btn-ghost" (click)="scrollTo('comparativo-rapido')">
                Ver comparativo rápido
              </button>
            </div>
          </div>

          <div class="cc-guide-hero__meta">
            <span>7 grupos de montadoras</span>
            <span>16 famílias de motores</span>
            <span>Sincronismo, prós e crônicos</span>
          </div>
        </header>

        <div class="cc-guide-layout">
          <aside class="cc-guide-sidebar" aria-label="Neste guia">
            <p class="cc-guide-sidebar__title">Neste guia</p>
            <nav class="cc-guide-sidebar__list">
              @for (step of navSteps; track step.id) {
                <button
                  type="button"
                  class="cc-guide-nav-item"
                  [class.is-active]="activeStep() === step.id"
                  (click)="scrollTo(step.id)"
                >
                  <span class="cc-guide-nav-num">{{ step.num }}</span>
                  <span>{{ step.label }}</span>
                </button>
              }
            </nav>
            <div class="cc-guide-sidebar__divider" aria-hidden="true"></div>
            <a routerLink="/guia-de-compra" class="cc-guide-nav-item cc-guide-nav-item--sources">
              <span aria-hidden="true">▶</span>
              <span>Guia de compra</span>
            </a>
          </aside>

          <main class="cc-guide-content">
            <section class="cc-guide-step" id="motor-vw">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">01</span>
                <div>
                  <h2>Volkswagen</h2>
                  <p>
                    Duas gerações bem diferentes dividem os anúncios de Gol, Fox, Voyage, Polo e
                    compactos da marca. O ano-modelo costuma definir qual família está sob o capô.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>EA111 (1.0 e 1.6 8V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Gol G4/G5/G6, Fox, Voyage, Saveiro, Polo antigo, Golf 1.6</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> bom torque em baixa no 1.6, peças baratas e qualquer oficina conhece bem.</li>
                    <li><strong>Atenção / crônicos:</strong> sensível a óleo fora da especificação (borra e desgaste prematuro de comando, tuchos e bronzinas), válvula antichama e bobina.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>EA211 (1.0 MPI, 1.6 MSI e TSI)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Gol 2017+, up!, Fox/Polo/Virtus/Nivus/T-Cross</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> excelente eficiência energética, moderno, econômico e correia com intervalo longo de troca.</li>
                    <li><strong>Atenção / crônicos:</strong> bomba d'água/carcaça em alguns lotes e exigência de óleo sintético correto; nos TSI, cuide da procedência do combustível e bicos injetores.</li>
                  </ul>
                </article>
              </div>
              <div class="cc-guide-rule">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
                <span>
                  <strong>Regra de ouro (EA111):</strong> peça comprovantes das últimas trocas de
                  óleo e desconfie de ruído metálico ("tec-tec") forte com o motor quente ou luz de
                  óleo piscando em marcha lenta.
                </span>
              </div>
            </section>

            <section class="cc-guide-step" id="motor-ford">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">02</span>
                <div>
                  <h2>Ford</h2>
                  <p>
                    Dos populares robustos de corrente de comando aos compactos mais modernos de
                    bloco em alumínio, cuidar do sistema de arrefecimento é o segredo na Ford.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Zetec Rocam (1.0 e 1.6 8V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--chain">Corrente de comando</span>
                  </div>
                  <p class="cc-engine-models">Fiesta, Ka, EcoSport, Focus antigos, Courier</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> motor simples, valente, dispensa troca periódica de correia dentada e tem bom custo de peças.</li>
                    <li><strong>Atenção / crônicos:</strong> carcaça da válvula termostática plástica costuma ressecar e vazar (muitos donos trocam por alumínio), causando superaquecimento se ignorada.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Sigma (1.5 e 1.6 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">New Fiesta, Ka 1.5 4 cil., Focus 1.6, EcoSport 1.6</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> funcionamento suave, bloco em alumínio muito confiável e bom rendimento na estrada.</li>
                    <li><strong>Atenção / crônicos:</strong> troca preventiva de correia dentada com esticador/bomba d'água e verificação de coxins de motor e mangueiras de arrefecimento.</li>
                  </ul>
                </article>
              </div>
              <div class="cc-guide-rule">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
                <span>
                  <strong>Regra de ouro (Zetec Rocam):</strong> inspecione o reservatório de água,
                  procure ferrugem ou vazamentos na válvula termostática e prefira unidades que já
                  usam aditivo e carcaça de alumínio.
                </span>
              </div>
            </section>

            <section class="cc-guide-step" id="motor-renault">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">03</span>
                <div>
                  <h2>Renault</h2>
                  <p>
                    As famílias antigas da Renault são conhecidas pela durabilidade mecânica em
                    uso severo — desde que o sincronismo e o ajuste de válvulas sejam respeitados.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>D4D (1.0 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Clio, Sandero, Logan, Symbol, Kangoo, Twingo</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> muito econômico na cidade, resistente e de manutenção acessível.</li>
                    <li><strong>Atenção / crônicos:</strong> requer regulagem periódica de folga de válvulas (ajuste mecânico), bobina, corpo de borboleta e vazamento na tampa de válvulas.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>K7M (1.6 8V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Sandero, Logan, Mégane, Scénic, Clio antigos</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> ótimo torque em baixa rotação, mecânica descomplicada e robusto para uso urbano e estrada.</li>
                    <li><strong>Atenção / crônicos:</strong> regulagem de válvulas periódica, vazamento na tampa/retentor e troca rigorosa da correia dentada com bomba d'água.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>K4M (1.6 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Sandero, Logan, Duster, Mégane, Scénic, Symbol</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> excelente desempenho em estrada, bloco muito durável e fácil de achar em usados.</li>
                    <li><strong>Atenção / crônicos:</strong> bobinas individuais sensíveis à umidade (evite lavar o motor) e troca de correia dentada exige ferramenta correta de fasagem.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>SCe (1.0 12V e 1.6 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--chain">Corrente de comando</span>
                  </div>
                  <p class="cc-engine-models">Kwid, Sandero, Logan, Duster, Captur, Stepway (2017+)</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> projeto moderno, econômico e com corrente de comando de baixa manutenção.</li>
                    <li><strong>Atenção / crônicos:</strong> verifique vazamentos em retentores ou cárter em unidades iniciais e mantenha o óleo exatamente na especificação do manual.</li>
                  </ul>
                </article>
              </div>
            </section>

            <section class="cc-guide-step" id="motor-gm">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">04</span>
                <div>
                  <h2>Chevrolet (GM)</h2>
                  <p>
                    As famílias I e II equiparam décadas de carros da Chevrolet no Brasil. São
                    projetos simples, com farta oferta de peças e manutenção previsível.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Família I (1.0, 1.4 e 1.8 8V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Celta, Corsa Classic, Prisma, Onix G1, Cobalt, Spin, Montana, Meriva (VHC, VHC-E, Econo.Flex, SPE/4)</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> manutenção baratíssima, enorme disponibilidade de peças e mecânica conhecida em todo o país.</li>
                    <li><strong>Atenção / crônicos:</strong> troca rigorosa da correia dentada, vazamento clássico na junta da tampa de válvulas, bobina/cabos e sistema de arrefecimento.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Família II (1.8 e 2.0 8V / 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Astra, Vectra, Zafira, Kadett, Monza, S10/Blazer antigas</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> fôlego sobrando, excelente durabilidade estrutural e muito conforto na estrada.</li>
                    <li><strong>Atenção / crônicos:</strong> consumo elevado, vazamentos de óleo na tampa/cárter e atenção redobrada à correia dentada nas versões 16V.</li>
                  </ul>
                </article>
              </div>
              <div class="cc-guide-rule">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </svg>
                <span>
                  <strong>Regra de ouro (GM Família I e II):</strong> se não houver comprovante
                  recente da troca da correia dentada e do esticador, inclua o serviço na revisão
                  imediata e verifique vazamentos na tampa de válvulas.
                </span>
              </div>
            </section>

            <section class="cc-guide-step" id="motor-fiat">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">05</span>
                <div>
                  <h2>Fiat</h2>
                  <p>
                    Os motores Fire dominam o mercado de entrada pelo baixo custo de reparo, enquanto
                    os E.torQ entregam simplicidade de corrente nos modelos maiores e SUVs.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Fire e Fire Evo (1.0 e 1.4 8V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Uno, Palio, Siena, Strada, Punto 1.4, Mobi, Argo (1.0/1.4)</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> um dos menores custos de manutenção do Brasil, peças em qualquer loja e ótimo para primeiro carro.</li>
                    <li><strong>Atenção / crônicos:</strong> vazamento comum na junta da tampa de válvulas, corrosão de selos do bloco por falta de aditivo e troca preventiva da correia dentada.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>E.torQ (1.6 e 1.8 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--chain">Corrente de comando</span>
                  </div>
                  <p class="cc-engine-models">Punto 1.6/1.8, Palio Sporting, Grand Siena, Bravo, Idea, Strada, Renegade 1.8, Toro 1.8</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> corrente de comando robusta e construção mecânica simples sem grandes surpresas no bloco.</li>
                    <li><strong>Atenção / crônicos:</strong> consumo mais elevado e respostas tímidas em baixa no 1.8; confira trocador de calor (nos automáticos), coxins e vazamentos na tampa.</li>
                  </ul>
                </article>
              </div>
            </section>

            <section class="cc-guide-step" id="motor-japoneses">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">06</span>
                <div>
                  <h2>Honda e Toyota</h2>
                  <p>
                    Referências de durabilidade no mercado de usados — mas mesmo projetos sólidos
                    precisam de histórico de manutenção e fluidos dentro do prazo.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Honda L13/L15 e R18/R20</h3>
                    <span class="cc-engine-pill cc-engine-pill--chain">Corrente de comando</span>
                  </div>
                  <p class="cc-engine-models">Fit, City, Civic (G8, G9, G10), HR-V, WR-V (i-DSI / i-VTEC)</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> confiabilidade altíssima, bom consumo urbano/rodoviário e excelente liquidez na revenda.</li>
                    <li><strong>Atenção / crônicos:</strong> regulagem periódica de válvulas, coxim hidráulico do motor (especialmente no Civic) e bobinas nos i-DSI antigos de 8 velas.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Toyota 1ZZ/3ZR e 1NR/2NR</h3>
                    <span class="cc-engine-pill cc-engine-pill--chain">Corrente de comando</span>
                  </div>
                  <p class="cc-engine-models">Corolla, Fielder, Etios, Yaris (VVT-i / Dual VVT-i)</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> durabilidade exemplar, baixo índice de falhas graves e ótimo funcionamento suave.</li>
                    <li><strong>Atenção / crônicos:</strong> verifique trocas de óleo no prazo, limpeza de bicos e eventual consumo de óleo em motores 1ZZ muito rodados sem cuidado.</li>
                  </ul>
                </article>
              </div>
            </section>

            <section class="cc-guide-step" id="motor-coreanos-franceses">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">07</span>
                <div>
                  <h2>Hyundai/Kia e PSA</h2>
                  <p>
                    Duas realidades importantes na hora de garimpar usados: motores coreanos de
                    corrente muito confiáveis e a grande diferença entre o 1.4 8V e o 1.6 16V na PSA.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>Hyundai/Kia Kappa 1.0 e Gamma 1.6</h3>
                    <span class="cc-engine-pill cc-engine-pill--chain">Corrente de comando</span>
                  </div>
                  <p class="cc-engine-models">HB20, Picanto, Cerato, Soul, Rio, Creta 1.6</p>
                  <ul class="cc-engine-points">
                    <li><strong>Pontos fortes:</strong> corrente de comando, bom desempenho no Gamma 1.6 e ótimo conjunto geral para uso urbano e estrada.</li>
                    <li><strong>Atenção / crônicos:</strong> catalisador em carros que rodaram com combustível ruim, bobinas individuais e cuidado com arrefecimento.</li>
                  </ul>
                </article>
                <article class="cc-guide-card">
                  <div class="cc-engine-card__top">
                    <h3>PSA TU4 (1.4 8V) vs. TU5 / EC5 (1.6 16V)</h3>
                    <span class="cc-engine-pill cc-engine-pill--belt">Correia dentada</span>
                  </div>
                  <p class="cc-engine-models">Peugeot 206/207/208, Citroën C3, Aircross, C4, 2008</p>
                  <ul class="cc-engine-points">
                    <li><strong>1.4 8V (TU4):</strong> mais sensível à junta do cabeçote queimada quando o arrefecimento é negligenciado.</li>
                    <li><strong>1.6 16V (TU5 / EC5):</strong> muito mais robusto, confiável e com bom desempenho quando mantido com correia e aditivo em dia.</li>
                  </ul>
                </article>
              </div>
            </section>

            <section class="cc-guide-step" id="comparativo-rapido">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">08</span>
                <div>
                  <h2>Comparativo rápido</h2>
                  <p>
                    Filtre por tipo de sincronismo ou busque pelo código do motor, montadora ou
                    modelo do carro para consultar rapidamente o principal ponto de atenção.
                  </p>
                </div>
              </div>

              <div class="cc-engine-filter-bar" aria-label="Filtrar motores">
                <input
                  type="search"
                  class="cc-engine-search"
                  placeholder="Buscar motor ou carro (ex.: EA111, Gol, Corsa, Clio...)"
                  [value]="searchQuery()"
                  (input)="onSearchChange($event)"
                  aria-label="Buscar motor, montadora ou modelo"
                />
                <div class="cc-guide-calc__pills" role="group" aria-label="Filtrar por sincronismo">
                  <button
                    type="button"
                    class="cc-guide-calc__pill"
                    [class.is-active]="syncFilter() === 'ALL'"
                    (click)="syncFilter.set('ALL')"
                  >
                    Todos ({{ allEngines.length }})
                  </button>
                  <button
                    type="button"
                    class="cc-guide-calc__pill"
                    [class.is-active]="syncFilter() === 'CHAIN'"
                    (click)="syncFilter.set('CHAIN')"
                  >
                    Corrente de comando
                  </button>
                  <button
                    type="button"
                    class="cc-guide-calc__pill"
                    [class.is-active]="syncFilter() === 'BELT'"
                    (click)="syncFilter.set('BELT')"
                  >
                    Correia dentada
                  </button>
                </div>
              </div>

              <div class="cc-guide-checks-box">
                <div class="cc-guide-checks-box__head">
                  <h3>Tabela de consulta rápida</h3>
                  <p>{{ filteredEngines().length }} de {{ allEngines.length }} famílias exibidas</p>
                </div>
                <div class="cc-guide-checks-list">
                  @if (filteredEngines().length === 0) {
                    <div class="cc-engine-empty">
                      Nenhum motor encontrado para "{{ searchQuery() }}". Tente outro termo ou limpe
                      o filtro de sincronismo.
                    </div>
                  } @else {
                    @for (engine of filteredEngines(); track engine.id) {
                      <div class="cc-engine-table-row">
                        <div class="cc-engine-table-main">
                          <strong>{{ engine.code }}</strong>
                          <span class="cc-engine-table-brand">{{ engine.brand }}</span>
                          <span
                            class="cc-engine-pill"
                            [class.cc-engine-pill--chain]="engine.sync === 'CHAIN'"
                            [class.cc-engine-pill--belt]="engine.sync === 'BELT'"
                          >
                            {{ engine.syncLabel }}
                          </span>
                        </div>
                        <div class="cc-engine-table-models">{{ engine.models }}</div>
                        <div class="cc-engine-table-watch">{{ engine.watchout }}</div>
                      </div>
                    }
                  }
                </div>
              </div>

              <details class="cc-guide-details">
                <summary>Correia dentada vs. Corrente de comando: qual a diferença na prática?</summary>
                <div class="cc-guide-details__grid">
                  <div>
                    <h4 class="cc-guide-details__heading cc-guide-details__heading--warn">Correia dentada</h4>
                    <ul class="cc-guide-details__list">
                      <li>Feita de borracha reforçada; tem prazo fixo de troca por quilometragem ou tempo (geralmente a cada 40 a 60 mil km ou 4 a 5 anos, salvo projetos estendidos).</li>
                      <li>Costuma ser silenciosa e de custo previsível, mas exige troca preventiva — se romper, pode causar danos graves no cabeçote.</li>
                      <li>Ao comprar um usado sem comprovante recente, vale incluir a troca no orçamento inicial.</li>
                    </ul>
                  </div>
                  <div>
                    <h4 class="cc-guide-details__heading cc-guide-details__heading--ok">Corrente de comando</h4>
                    <ul class="cc-guide-details__list">
                      <li>Feita de metal e lubrificada pelo próprio óleo do motor; projetada para durar muito mais sem troca programada curta.</li>
                      <li>Não significa "zero manutenção": se o óleo for negligenciado, guias e tensionadores podem desgastar e gerar ruído metálico.</li>
                      <li>Na visita presencial, escute a partida a frio em busca de barulho excessivo de corrente batendo.</li>
                    </ul>
                  </div>
                </div>
              </details>
            </section>

            <section class="cc-guide-cta" aria-label="Explorar modelos do catálogo">
              <div>
                <h2>Pronto para comparar no catálogo?</h2>
                <p>Veja fichas por geração, FIPE, cesta de peças e defeitos crônicos de cada modelo.</p>
              </div>
              <a routerLink="/" class="cc-guide-cta__btn">Explorar modelos →</a>
            </section>
          </main>
        </div>
      </div>
    </div>
  `,
})
export class EngineGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly activeStep = signal('motor-vw');
  protected readonly syncFilter = signal<'ALL' | SyncType>('ALL');
  protected readonly searchQuery = signal('');

  protected readonly navSteps: readonly NavStep[] = [
    { id: 'motor-vw', num: '01', label: 'Volkswagen (EA111 e EA211)' },
    { id: 'motor-ford', num: '02', label: 'Ford (Zetec Rocam e Sigma)' },
    { id: 'motor-renault', num: '03', label: 'Renault (D4D, K7M, K4M e SCe)' },
    { id: 'motor-gm', num: '04', label: 'Chevrolet GM (Família I e II)' },
    { id: 'motor-fiat', num: '05', label: 'Fiat (Fire e E.torQ)' },
    { id: 'motor-japoneses', num: '06', label: 'Honda e Toyota' },
    { id: 'motor-coreanos-franceses', num: '07', label: 'Hyundai/Kia e PSA' },
    { id: 'comparativo-rapido', num: '08', label: 'Comparativo rápido' },
  ];

  protected readonly allEngines: readonly EngineRow[] = [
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
      id: 'hyundai-kia',
      code: 'Kappa 1.0 e Gamma 1.6',
      brand: 'Hyundai / Kia',
      sync: 'CHAIN',
      syncLabel: 'Corrente de comando',
      models: 'HB20, Picanto, Cerato, Soul, Rio, Creta 1.6',
      watchout: 'Catalisador sensível a combustível ruim, bobinas individuais e arrefecimento.',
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
        'Conheça os principais motores de carros usados no Brasil (EA111, EA211, Zetec Rocam, D4D, K7M, K4M, Família I e II GM, Fire, E.torQ e mais), seus prós e pontos de atenção.',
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
