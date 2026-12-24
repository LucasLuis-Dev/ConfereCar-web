import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';

interface GuideVideo {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly duration: string;
  readonly summary: string;
}

interface RedFlagItem {
  readonly title: string;
  readonly description: string;
  readonly timestamp: string;
  readonly seconds: number;
}

interface InspectionPoint {
  readonly title: string;
  readonly description: string;
  readonly timestamp: string;
  readonly seconds: number;
}

@Component({
  selector: 'cc-buying-guide-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="cc-detail-page">
      <div class="cc-container cc-page-pad">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/" class="breadcrumb__root">Descobrir</a>
          <span>›</span>
          <strong>Guia de compra de usados</strong>
        </nav>

        <article class="guide">
          <header class="cc-panel-card guide-hero">
            <span class="guide-hero__eyebrow">GUIA PRÁTICO</span>
            <h1>Como comprar um carro usado sem cair em cilada</h1>
            <p class="guide-hero__lead">
              Passo a passo organizado desde decidir se é a hora certa até transferir o documento e
              fazer a revisão preventiva pós-compra.
            </p>

            <a
              class="credit-pill"
              href="https://www.youtube.com/@carrodereview"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
              <span>Baseado nos vídeos do canal <strong>carro de review (@carrodereview)</strong> ↗</span>
            </a>

            <nav class="guide-toc" aria-label="Etapas do guia">
              @for (item of toc; track item.id) {
                <button type="button" (click)="scrollTo(item.id)">{{ item.label }}</button>
              }
            </nav>
          </header>

          <section class="cc-panel-card" aria-label="Vídeos que baseiam este guia">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </span>
              <h2>Vídeos-base (carro de review)</h2>
            </div>

            <div class="video-grid">
              @for (video of videos; track video.id) {
                <a class="vid-card" [href]="video.url" target="_blank" rel="noopener noreferrer">
                  <div class="vid-card__thumb">
                    <img
                      [src]="'https://i.ytimg.com/vi/' + video.id + '/mqdefault.jpg'"
                      [alt]="video.title"
                      loading="lazy"
                    />
                    <span class="vid-card__dur">{{ video.duration }}</span>
                  </div>
                  <div class="vid-card__body">
                    <h3>{{ video.title }}</h3>
                    <p>{{ video.summary }}</p>
                    <span class="vid-card__cta">Assistir no YouTube ↗</span>
                  </div>
                </a>
              }
            </div>
          </section>

          <section class="cc-panel-card" id="parte-0">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">0</span>
              <h2>Antes de tudo: será que você deve comprar agora?</h2>
            </div>
            <p class="section-meta">
              Baseado nos capítulos
              <a [href]="chapterUrl(135)" target="_blank" rel="noopener noreferrer">01:30</a> e
              <a [href]="chapterUrl(149)" target="_blank" rel="noopener noreferrer">02:29</a>.
            </p>
            <div class="cc-proscons-grid">
              <div class="cc-pc-box cc-pc-box--pros">
                <h3>Necessidade vs. desejo</h3>
                <ul>
                  <li>Separe o carro que resolve sua rotina real do carro que você apenas gostaria de ter.</li>
                  <li>Lembre que um carro gera custos contínuos: combustível, seguro, IPVA, licenciamento, pneus e manutenção.</li>
                </ul>
              </div>
              <div class="cc-pc-box cc-pc-box--cons">
                <h3>Regra de ouro do orçamento</h3>
                <ul>
                  <li>Nunca gaste 100% do dinheiro disponível na compra do veículo.</li>
                  <li>Reserve parte da verba para transferência, documentação e revisão preventiva imediata.</li>
                </ul>
              </div>
            </div>
          </section>

          <section class="cc-panel-card" id="parte-1">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">1</span>
              <h2>Pesquisa, Tabela FIPE e busca no Marketplace</h2>
            </div>
            <p class="section-meta">
              Capítulos
              <a [href]="chapterUrl(372)" target="_blank" rel="noopener noreferrer">06:12</a> ·
              <a [href]="chapterUrl(429)" target="_blank" rel="noopener noreferrer">07:09</a> ·
              <a [href]="chapterUrl(498)" target="_blank" rel="noopener noreferrer">08:18</a> ·
              <a [href]="chapterUrl(611)" target="_blank" rel="noopener noreferrer">10:11</a> ·
              <a [href]="chapterUrl(967)" target="_blank" rel="noopener noreferrer">16:07</a>
              + dicas de garimpo no
              <a href="https://youtu.be/MKU-ISC31AA" target="_blank" rel="noopener noreferrer">segundo vídeo ↗</a>.
            </p>
            <div class="step-grid">
              <div class="step-tile">
                <strong>Entenda a Tabela FIPE</strong>
                <p>A FIPE é uma referência média nacional de preço — não é preço fixo nem garantia do estado real de conservação do anúncio.</p>
              </div>
              <div class="step-tile">
                <strong>Escolha pelo uso e manutenção</strong>
                <p>Defina primeiro seu perfil (primeiro carro, urbano, estrada ou família) e compare o custo de peças antes de olhar estética.</p>
              </div>
              <div class="step-tile">
                <strong>Garimpo no Marketplace</strong>
                <p>Use filtros objetivos, leia a descrição inteira, observe a qualidade das fotos e desconfie de anúncios muito abaixo da média.</p>
              </div>
              <div class="step-tile">
                <strong>Negociação no chat</strong>
                <p>Converse com educação, pergunte histórico/pendências antes de visitar e <strong>nunca</strong> faça pagamento antecipado ou sinal.</p>
              </div>
            </div>
          </section>

          <section class="cc-panel-card" id="alertas">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">!</span>
              <h2>Armadilhas comuns nos anúncios</h2>
            </div>
            <p class="section-meta">Pontos de alerta abordados entre 17:10 e 24:35 do guia definitivo.</p>
            <div class="alert-list">
              @for (flag of redFlags; track flag.title) {
                <div class="alert-item">
                  <div>
                    <h3>{{ flag.title }}</h3>
                    <p>{{ flag.description }}</p>
                  </div>
                  <a
                    class="ts-pill"
                    [href]="chapterUrl(flag.seconds)"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver em {{ flag.timestamp }} ↗
                  </a>
                </div>
              }
            </div>
          </section>

          <section class="cc-panel-card" id="parte-2">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">2</span>
              <h2>Como avaliar o carro pessoalmente</h2>
            </div>
            <p class="section-meta">Checklist baseado nos capítulos de 24:35 a 34:38.</p>
            <div class="alert-list">
              @for (point of inspectionPoints; track point.title) {
                <div class="alert-item">
                  <div>
                    <h3>{{ point.title }}</h3>
                    <p>{{ point.description }}</p>
                  </div>
                  <a
                    class="ts-pill"
                    [href]="chapterUrl(point.seconds)"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver em {{ point.timestamp }} ↗
                  </a>
                </div>
              }
            </div>
          </section>

          <div class="cc-bento-top" id="pos-compra">
            <section class="cc-panel-card">
              <div class="cc-panel-head">
                <span class="cc-panel-icon" aria-hidden="true">3</span>
                <h2>A saga burocrática</h2>
              </div>
              <p class="section-meta">
                Capítulo <a [href]="chapterUrl(2079)" target="_blank" rel="noopener noreferrer">34:39</a>.
              </p>
              <ul class="clean-list">
                <li>Confira débitos (IPVA, licenciamento, multas e restrições) antes de transferir o dinheiro.</li>
                <li>Emita o contrato/ATPV-e corretamente e faça o pagamento somente para o titular do documento.</li>
                <li>Realize a vistoria de transferência dentro do prazo legal para evitar multa e bloqueios.</li>
              </ul>
            </section>

            <section class="cc-panel-card">
              <div class="cc-panel-head">
                <span class="cc-panel-icon" aria-hidden="true">4</span>
                <h2>Depois de comprar o carro</h2>
              </div>
              <p class="section-meta">
                Capítulo <a [href]="chapterUrl(2232)" target="_blank" rel="noopener noreferrer">37:12</a>.
              </p>
              <ul class="clean-list">
                <li>Troque óleo e filtros básicos imediatamente se não houver comprovante recente confiável.</li>
                <li>Inspecione correia dentada (ou corrente), velas, freios, pneus e sistema de arrefecimento.</li>
                <li>Guarde todas as notas de manutenção — isso facilita e valoriza muito a revenda futura.</li>
              </ul>
            </section>
          </div>

          <section class="cc-panel-card guide-credit-box">
            <div>
              <h2>Créditos e agradecimento</h2>
              <p>
                Este guia foi estruturado a partir dos vídeos do canal
                <a href="https://www.youtube.com/@carrodereview" target="_blank" rel="noopener noreferrer">
                  <strong>carro de review (@carrodereview)</strong>
                </a>.
                Recomendamos assistir aos vídeos completos para conferir os exemplos práticos,
                histórias reais e explicações detalhadas.
              </p>
            </div>
            <a routerLink="/" class="cc-btn cc-btn-primary">
              Explorar modelos no ConfereCar →
            </a>
          </section>
        </article>
      </div>
    </div>
  `,
  styles: `
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 13px;
      color: var(--cc-text-muted);
      margin-bottom: 16px;
    }
    .breadcrumb__root { color: var(--cc-primary); font-weight: 700; }
    .breadcrumb strong { color: #0d2430; }
    .guide { display: flex; flex-direction: column; gap: 20px; }
    .guide-hero__eyebrow {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--cc-primary);
      margin-bottom: 8px;
    }
    .guide-hero h1 {
      margin: 0 0 10px;
      font-size: clamp(28px, 3.6vw, 40px);
      font-weight: 800;
      letter-spacing: -1.1px;
      line-height: 1.08;
      color: #0d2430;
    }
    .guide-hero__lead {
      margin: 0 0 18px;
      max-width: 680px;
      font-size: 15.5px;
      color: var(--cc-text-secondary);
    }
    .credit-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border-radius: 999px;
      background: #fdecec;
      color: #b42318;
      font-size: 12.5px;
      font-weight: 600;
      transition: background-color 0.15s ease;
    }
    .credit-pill:hover { background: #fbd5d5; }
    .guide-toc {
      margin-top: 20px;
      padding-top: 18px;
      border-top: 1px solid var(--cc-divider);
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .guide-toc button {
      border: 1px solid #e3eaf0;
      background: #f8fafc;
      color: #334155;
      border-radius: 999px;
      padding: 6px 14px;
      font-family: var(--cc-font-body);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .guide-toc button:hover { border-color: #0d2430; color: #0d2430; }
    .video-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-top: 18px;
    }
    .vid-card {
      border: 1px solid #e6edf2;
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      transition: transform 0.16s ease, box-shadow 0.16s ease;
    }
    .vid-card:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(13, 36, 48, 0.08); }
    .vid-card__thumb { position: relative; aspect-ratio: 16 / 9; background: #0d2430; }
    .vid-card__thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .vid-card__dur {
      position: absolute;
      right: 10px;
      bottom: 10px;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(13, 36, 48, 0.88);
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
    }
    .vid-card__body { padding: 16px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
    .vid-card__body h3 { margin: 0; font-size: 15.5px; font-weight: 800; color: #0d2430; }
    .vid-card__body p { margin: 0; font-size: 13px; color: #475569; }
    .vid-card__cta { margin-top: auto; padding-top: 8px; font-size: 12.5px; font-weight: 700; color: var(--cc-primary); }
    .section-meta { margin: 6px 0 16px; font-size: 12.5px; color: var(--cc-text-muted); }
    .section-meta a { color: #3458bd; font-weight: 700; }
    .section-meta a:hover { text-decoration: underline; }
    .step-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .step-tile { background: #f4f7fa; border-radius: 12px; padding: 16px 18px; }
    .step-tile > strong { display: block; font-family: var(--cc-font-display); font-size: 14.5px; color: #0d2430; margin-bottom: 5px; }
    .step-tile p { margin: 0; font-size: 13px; color: #475569; line-height: 1.5; }
    .alert-list { display: flex; flex-direction: column; gap: 10px; }
    .alert-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      border: 1px solid #e6edf2;
      border-radius: 12px;
      padding: 14px 18px;
      background: #ffffff;
    }
    .alert-item h3 { margin: 0 0 3px; font-size: 14.5px; font-weight: 800; color: #0d2430; }
    .alert-item p { margin: 0; font-size: 13px; color: #475569; }
    .ts-pill {
      flex-shrink: 0;
      padding: 5px 11px;
      border-radius: 999px;
      background: #eef2ff;
      color: #3458bd;
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
    }
    .ts-pill:hover { background: #dce6ff; }
    .clean-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; font-size: 13.5px; color: #334155; }
    .guide-credit-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      flex-wrap: wrap;
      background: #f0f9f4;
      border-color: #c7e8d6;
    }
    .guide-credit-box h2 { margin: 0 0 6px; font-size: 18px; font-weight: 800; color: #0d2430; }
    .guide-credit-box p { margin: 0; max-width: 650px; font-size: 13.5px; color: #334155; }
    .guide-credit-box a strong { color: var(--cc-primary); }
    @media (max-width: 820px) {
      .video-grid, .step-grid { grid-template-columns: 1fr; }
      .alert-item { flex-direction: column; align-items: flex-start; gap: 8px; }
    }
  `,
})
export class BuyingGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly toc = [
    { id: 'parte-0', label: '0. Hora certa' },
    { id: 'parte-1', label: '1. Pesquisa e FIPE' },
    { id: 'alertas', label: 'Armadilhas' },
    { id: 'parte-2', label: '2. Avaliar o carro' },
    { id: 'pos-compra', label: '3 e 4. Burocracia e pós-compra' },
  ];

  protected readonly videos: readonly GuideVideo[] = [
    {
      id: 'UsMnP3VKmJE',
      title: 'como comprar um carro: o guia definitivo',
      url: 'https://youtu.be/UsMnP3VKmJE',
      duration: '40:57',
      summary: 'Passo a passo completo: decisão de compra, FIPE, negociação, armadilhas, avaliação presencial, transferência e pós-compra.',
    },
    {
      id: 'MKU-ISC31AA',
      title: 'COMO PROCURAR SEU PRIMEIRO CARRO NO MARKETPLACE',
      url: 'https://youtu.be/MKU-ISC31AA',
      duration: '22:33',
      summary: 'Dicas práticas de garimpo em marketplaces para filtrar boas oportunidades e evitar anúncios suspeitos no primeiro carro.',
    },
  ];

  protected readonly redFlags: readonly RedFlagItem[] = [
    { title: 'IPVA atrasado e multas', description: 'Pesquise débitos antes de negociar e desconte tudo corretamente em contrato — nunca compre só na palavra.', timestamp: '17:10', seconds: 1030 },
    { title: 'Dupla transferência, sem recibo ou em nome de falecido', description: 'Risco alto de dor de cabeça jurídica e carro travado sem conseguir passar para o seu nome.', timestamp: '17:47', seconds: 1067 },
    { title: 'Ex-carro de locadora', description: 'Pode ter rodado muito em pouco tempo com manutenção básica; exija laudo cautelar e compare com o preço pedido.', timestamp: '19:24', seconds: 1164 },
    { title: 'Carro de repasse', description: 'Vendido sem garantia e geralmente sem revisão; só vale a pena se você entender bem de mecânica e assumir o risco.', timestamp: '20:13', seconds: 1213 },
    { title: 'Carro de leilão', description: 'Entenda a diferença entre financeira e média/grande monta — afeta seguro, liquidez e valor real de revenda.', timestamp: '21:00', seconds: 1260 },
  ];

  protected readonly inspectionPoints: readonly InspectionPoint[] = [
    { title: 'Procedência', description: 'Verifique histórico de donos, notas fiscais, manual e carimbos de revisão antes de olhar só aparência.', timestamp: '26:35', seconds: 1595 },
    { title: 'Quilometragem real', description: 'Compare o número no painel com o desgaste natural de volante, pedais, manopla e bancos.', timestamp: '26:55', seconds: 1615 },
    { title: 'Estado de conservação vs. avarias estéticas', description: 'Pequenos ralados são fáceis de resolver; desleixo mecânico generalizado sai muito mais caro.', timestamp: '28:05', seconds: 1685 },
    { title: 'Danos estruturais', description: 'Observe alinhamento de portas, capô, porta-malas e longarinas — prefira sempre laudo cautelar independente.', timestamp: '30:23', seconds: 1823 },
    { title: 'Sinais de enchente', description: 'Cheque cheiro de mofo, oxidação sob os bancos, lama em cantos escondidos e falhas elétricas.', timestamp: '31:31', seconds: 1891 },
    { title: 'Carros modificados e checagem final', description: 'Avalie se alterações foram bem feitas e faça vistoria com mecânico de confiança antes de fechar negócio.', timestamp: '31:50', seconds: 1910 },
  ];

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Como comprar um carro usado: guia passo a passo | ConfereCar',
      description: 'Guia prático de compra de carro usado estruturado com base nos vídeos do canal carro de review (@carrodereview).',
    });
  }

  protected chapterUrl(seconds: number): string {
    return `https://youtu.be/UsMnP3VKmJE?t=${seconds}`;
  }

  protected scrollTo(id: string): void {
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
