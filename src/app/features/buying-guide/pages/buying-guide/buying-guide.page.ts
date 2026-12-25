import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';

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
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-detail-page">
      <div class="cc-container cc-page-pad">
        <nav class="cc-breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/">Descobrir</a>
          <span>›</span>
          <strong>Guia de compra</strong>
        </nav>

        <header class="cc-guide-hero">
          <div class="cc-guide-hero__main">
            <span class="cc-guide-hero__eyebrow">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
              </svg>
              Guia de compra
            </span>
            <h1>
              Como comprar um carro usado
              <span class="cc-guide-hero__accent">sem cair em cilada.</span>
            </h1>
            <p class="cc-guide-hero__lead">
              Do orçamento à transferência: saiba o que pesquisar, como avaliar o carro e quando
              vale a pena desistir do negócio.
            </p>
            <div class="cc-guide-hero__actions">
              <button type="button" class="cc-guide-hero__btn-mint" (click)="scrollTo('etapa-01')">
                Começar pelo orçamento →
              </button>
              <button type="button" class="cc-guide-hero__btn-ghost" (click)="scrollTo('etapa-07')">
                Ir para a vistoria
              </button>
            </div>
          </div>

          <div class="cc-guide-hero__meta">
            <span>8 etapas práticas</span>
            <span>5 vídeos de referência</span>
            <span>Do planejamento à pós-compra</span>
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
            <button
              type="button"
              class="cc-guide-nav-item cc-guide-nav-item--sources"
              [class.is-active]="activeStep() === 'fontes'"
              (click)="scrollTo('fontes')"
            >
              <span aria-hidden="true">▶</span>
              <span>Vídeos e créditos</span>
            </button>
          </aside>

          <main class="cc-guide-content">
            <section class="cc-guide-step" id="etapa-01">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">01</span>
                <div>
                  <h2>É a hora certa de comprar?</h2>
                  <p>
                    Antes de abrir os anúncios, defina o que o carro precisa resolver na sua rotina
                    e quanto você consegue gastar sem comprometer a reserva.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Calcule o custo de ter o carro</h3>
                  <p>
                    Some combustível, seguro, IPVA, licenciamento, pneus e manutenção. O preço do
                    anúncio é só o começo.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Separe uma reserva</h3>
                  <p>
                    Não gaste toda a verba na compra. Guarde dinheiro para transferência,
                    documentação e uma revisão inicial.
                  </p>
                </article>
              </div>
              <div class="cc-guide-rule">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
                  <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
                </svg>
                <span>
                  <strong>Regra de ouro:</strong> defina o teto do anúncio só depois de separar o
                  dinheiro da documentação e da primeira revisão.
                </span>
              </div>
              <div class="cc-guide-links">
                <a class="cc-guide-link" href="https://youtu.be/UsMnP3VKmJE" target="_blank" rel="noopener noreferrer">
                  Ver orientações no vídeo →
                </a>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-02">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">02</span>
                <div>
                  <h2>À vista, consórcio ou financiamento?</h2>
                  <p>
                    Compare o valor total, o prazo para receber o carro e o impacto no orçamento. A
                    menor parcela não significa o menor custo.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards cc-guide-cards--3">
                <article class="cc-guide-card">
                  <h3>À vista</h3>
                  <p>
                    Negocie o preço sem consumir a reserva destinada à documentação e à revisão.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Consórcio</h3>
                  <p>
                    Confira taxa de administração, fundo de reserva, reajustes e limite de idade do
                    usado. A entrega depende de contemplação por sorteio ou lance; desconfie de
                    promessas garantidas.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Financiamento</h3>
                  <p>
                    Compare o Custo Efetivo Total (CET) e o total pago. Simule entradas e prazos
                    diferentes, e consulte as condições para amortizar o saldo.
                  </p>
                </article>
              </div>
              <div class="cc-guide-summary-box">
                <div class="cc-guide-summary-row">
                  <strong>Prazo de entrega</strong>
                  <span>À vista ou após aprovação do crédito; no consórcio, após contemplação.</span>
                </div>
                <div class="cc-guide-summary-row">
                  <strong>Custo a comparar</strong>
                  <span>Preço negociado à vista, taxas e reajustes do consórcio ou CET do financiamento.</span>
                </div>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-03">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">03</span>
                <div>
                  <h2>Entenda o câmbio da versão</h2>
                  <p>
                    A reputação do modelo não substitui a análise da transmissão específica. Confirme
                    a versão e procure comprovantes de manutenção.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Manual</h3>
                  <p>
                    Em geral é mais simples de manter. No test-drive, observe desgaste da embreagem
                    e dificuldade nos engates.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Automático convencional</h3>
                  <p>
                    Verifique o histórico de fluido e o comportamento a frio e a quente. Trancos ou
                    demora no engate pedem diagnóstico.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>CVT</h3>
                  <p>
                    Pode ser confortável no trânsito. Confira se a manutenção respeita o intervalo
                    e a especificação do fluido do fabricante.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Automatizado</h3>
                  <p>
                    O custo e o comportamento variam por sistema. Pesquise a caixa da versão e peça
                    avaliação se houver trancos excessivos ou alertas.
                  </p>
                </article>
              </div>
              <div class="cc-guide-links">
                <a class="cc-guide-link" href="https://youtu.be/rQj6ooKC0sc" target="_blank" rel="noopener noreferrer">
                  Ver comparativo de câmbios →
                </a>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-04">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">04</span>
                <div>
                  <h2>Onde economizar — e onde não cortar</h2>
                  <p>
                    O melhor negócio não é necessariamente o anúncio mais barato. Procedência,
                    manutenção e espaço no orçamento importam mais.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Vale investir</h3>
                  <p>
                    Pague por uma avaliação independente, use os fluidos na especificação do
                    fabricante e mantenha as revisões preventivas em dia.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Pode sair caro</h3>
                  <p>
                    Comprar por impulso, abrir mão da vistoria ou assumir parcelas que inviabilizam
                    seguro e reparos pode transformar um desconto em prejuízo.
                  </p>
                </article>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-05">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">05</span>
                <div>
                  <h2>Pesquise o modelo antes do anúncio</h2>
                  <p>
                    Escolha pelo seu uso real: primeiro carro, trânsito urbano, estrada ou família.
                    Compare versões e custo de peças antes de decidir pela aparência.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Use a FIPE como referência</h3>
                  <p>
                    Consulte o código e o mês da versão exata. A média nacional não é preço
                    obrigatório nem atestado de conservação.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Faça uma triagem dos anúncios</h3>
                  <p>
                    Leia a descrição, compare fotos e preços, pergunte sobre histórico e
                    pendências. Desconfie de valores muito baixos e evite transferir sinal antes de
                    verificar o carro e o vendedor.
                  </p>
                </article>
              </div>
              <div class="cc-guide-links">
                <a class="cc-guide-link" href="https://veiculos.fipe.org.br/" target="_blank" rel="noopener noreferrer">
                  Consultar a FIPE oficial →
                </a>
                <a class="cc-guide-link" href="https://youtu.be/MKU-ISC31AA" target="_blank" rel="noopener noreferrer">
                  Dicas para buscar anúncios →
                </a>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-06">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">06</span>
                <div>
                  <h2>Identifique sinais de alerta</h2>
                  <p>
                    Confirme a situação do veículo antes de negociar. Se o histórico não estiver
                    claro, interrompa a compra até esclarecer as pendências.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Débitos e restrições</h3>
                  <p>
                    Confira IPVA, multas e licenciamento nos canais oficiais. Registre no contrato
                    como as pendências serão resolvidas.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Documento irregular</h3>
                  <p>
                    Se o vendedor não for o titular, faltar recibo ou houver inventário ou
                    transferência pendente, confirme com o Detran o que é necessário antes de pagar.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Ex-locadora ou repasse</h3>
                  <p>
                    Verifique histórico de uso e revisões. Peça laudo cautelar e confirme as
                    condições e garantias aplicáveis no contrato.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Leilão ou sinistro</h3>
                  <p>
                    Investigue a origem e a extensão dos danos. Consulte a seguradora sobre
                    aceitação e considere o efeito na revenda.
                  </p>
                </article>
              </div>
              <div class="cc-guide-links">
                <a class="cc-guide-link" href="https://youtu.be/UsMnP3VKmJE" target="_blank" rel="noopener noreferrer">
                  Ver exemplos no vídeo →
                </a>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-07">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">07</span>
                <div>
                  <h2>Avalie o carro pessoalmente</h2>
                  <p>
                    Combine a visita de dia, peça um test-drive e conte com um mecânico de
                    confiança. Um checklist ajuda, mas não substitui avaliação profissional.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Histórico e quilometragem</h3>
                  <p>
                    Compare manual, notas e revisões com o desgaste de volante, pedais e bancos.
                    Queda ou inconsistência na sequência de registros merece investigação.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Carroceria e estrutura</h3>
                  <p>
                    Compare folgas, tons de pintura e alinhamento. Diferencie avarias estéticas de
                    danos estruturais, que devem ser avaliados em laudo independente.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Enchente e modificações</h3>
                  <p>
                    Observe mofo, oxidação sob os bancos, lama e falhas elétricas. Peça avaliação
                    técnica de mudanças no carro.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Test-drive e checagem final</h3>
                  <p>
                    Observe motor, câmbio, direção, suspensão, freios e painel. Aproveite a
                    inspeção para levantar reparos antes de negociar.
                  </p>
                </article>
              </div>
              <div class="cc-guide-links">
                <a class="cc-guide-link" routerLink="/carros/toyota/corolla-2-0-xei-2013/checklist">
                  Abrir checklist de exemplo →
                </a>
                <a class="cc-guide-link" href="https://youtu.be/UsMnP3VKmJE" target="_blank" rel="noopener noreferrer">
                  Ver orientações no vídeo →
                </a>
              </div>
            </section>

            <section class="cc-guide-step" id="etapa-08">
              <div class="cc-guide-step__head">
                <span class="cc-guide-step__num">08</span>
                <div>
                  <h2>Transfira o veículo e programe a revisão</h2>
                  <p>
                    Documentação e manutenção são as últimas etapas da compra, não tarefas para
                    deixar para depois.
                  </p>
                </div>
              </div>
              <div class="cc-guide-cards">
                <article class="cc-guide-card">
                  <h3>Transferência</h3>
                  <p>
                    Confira débitos e titularidade. Preencha o contrato e a ATPV-e conforme o
                    procedimento do Detran, confirme quem recebe o pagamento e conclua a vistoria e
                    a transferência no prazo aplicável.
                  </p>
                </article>
                <article class="cc-guide-card">
                  <h3>Primeira revisão</h3>
                  <p>
                    Sem comprovante recente, revise óleo, filtros e o sincronismo. Verifique também
                    velas, freios, pneus e arrefecimento. Guarde as notas de manutenção.
                  </p>
                </article>
              </div>
              <div class="cc-guide-links">
                <a class="cc-guide-link" href="https://youtu.be/UsMnP3VKmJE" target="_blank" rel="noopener noreferrer">
                  Ver orientações sobre documentação e revisão →
                </a>
              </div>
            </section>

            <section class="cc-guide-sources" id="fontes">
              <span class="cc-guide-sources__eyebrow">Fontes do guia</span>
              <h2>Vídeos para aprofundar</h2>
              <p class="cc-guide-sources__lead">
                Conteúdo organizado a partir dos canais
                <a href="https://www.youtube.com/@carrodereview" target="_blank" rel="noopener noreferrer">Carro de Review</a>
                e
                <a href="https://www.youtube.com/@leiaoanuncioateofinal" target="_blank" rel="noopener noreferrer">Leia o Anúncio Até o Final</a>.
              </p>

              <div class="cc-guide-sources__list">
                @for (video of sourceVideos; track video.id) {
                  <a
                    class="cc-guide-source-row"
                    [href]="video.url"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span class="cc-guide-play" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    </span>
                    <div class="cc-guide-source-info">
                      <strong>{{ video.title }}</strong>
                      <span>{{ video.channel }}</span>
                    </div>
                    <span class="cc-guide-source-cta">Assistir ↗</span>
                  </a>
                }
              </div>
            </section>

            <section class="cc-guide-cta" aria-label="Explorar modelos do catálogo">
              <div>
                <h2>Já sabe o que procurar?</h2>
                <p>Compare a FIPE e os custos dos modelos do catálogo.</p>
              </div>
              <a routerLink="/" class="cc-guide-cta__btn">Explorar modelos →</a>
            </section>
          </main>
        </div>
      </div>
    </div>
  `,
})
export class BuyingGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly activeStep = signal('etapa-01');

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
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
