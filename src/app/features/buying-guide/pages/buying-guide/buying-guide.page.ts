import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../../../core/services/seo.service';

interface GuideVideo {
  readonly id: string;
  readonly channel: string;
  readonly title: string;
  readonly url: string;
  readonly duration: string;
  readonly summary: string;
}

interface TimestampItem {
  readonly title: string;
  readonly description: string;
  readonly timestamp: string;
  readonly videoId: string;
  readonly seconds: number;
}

interface GearboxCard {
  readonly name: string;
  readonly badge: string;
  readonly tone: 'low' | 'medium' | 'high';
  readonly description: string;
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
          <strong>Guia de compra de usados</strong>
        </nav>

        <article class="guide">
          <header class="cc-panel-card guide-hero">
            <span class="guide-hero__eyebrow">GUIA PRÁTICO</span>
            <h1>Como comprar um carro usado sem cair em cilada</h1>
            <p class="guide-hero__lead">
              Passo a passo organizado desde decidir se é a hora certa, entender câmbios, evitar
              economias burras e comparar consórcio vs. financiamento até transferir o documento.
            </p>

            <div class="credits-row">
              <a
                class="credit-pill"
                href="https://www.youtube.com/@carrodereview"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span><strong>carro de review</strong> (@carrodereview) ↗</span>
              </a>
              <a
                class="credit-pill"
                href="https://www.youtube.com/@leiaoanuncioateofinal"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span><strong>Leia o Anuncio Até O Final.</strong> ↗</span>
              </a>
            </div>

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
              <h2>Vídeos-base do guia (5)</h2>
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
                    <span class="vid-card__channel">{{ video.channel }}</span>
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
              Capítulos
              <a [href]="videoAt('UsMnP3VKmJE', 90)" target="_blank" rel="noopener noreferrer">01:30</a> e
              <a [href]="videoAt('UsMnP3VKmJE', 149)" target="_blank" rel="noopener noreferrer">02:29</a>
              (carro de review).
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

          <section class="cc-panel-card" id="pagamento">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">$</span>
              <h2>Consórcio vs. Financiamento (e compra à vista)</h2>
            </div>
            <p class="section-meta">
              Entenda os custos reais e quando cada modalidade faz sentido antes de assumir parcelas.
            </p>

            <div class="cc-proscons-grid">
              <div class="cc-pc-box cc-pc-box--cons">
                <h3>Financiamento</h3>
                <ul>
                  <li><strong>Entrega imediata:</strong> você já sai com o carro assim que o banco aprova o crédito.</li>
                  <li><strong>Cobra juros compostos (CET):</strong> entrada baixa em 48–60x pode fazer você pagar 1,5x a 2x o valor do carro.</li>
                  <li><strong>Como usar bem:</strong> compare sempre o Custo Efetivo Total (CET), dê a maior entrada possível e amortize parcelas do final quando sobrar dinheiro.</li>
                </ul>
              </div>
              <div class="cc-pc-box cc-pc-box--pros">
                <h3>Consórcio</h3>
                <ul>
                  <li><strong>Sem juros compostos:</strong> cobra taxa de administração (em geral 12% a 22%) diluída no prazo e fundo de reserva.</li>
                  <li><strong>Sem entrega garantida:</strong> você só pega o carro quando for contemplado por sorteio ou der um lance forte.</li>
                  <li><strong>Atenção às regras:</strong> a carta sofre reajuste anual (parcela sobe), existe limite de idade para comprar carro usado e nunca acredite em “contemplação garantida”.</li>
                </ul>
              </div>
            </div>

            <div class="cc-compare-wrap">
              <table class="cc-compare-table">
                <thead>
                  <tr>
                    <th>Critério</th>
                    <th>À vista</th>
                    <th>Consórcio</th>
                    <th>Financiamento</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Quando pega o carro</td>
                    <td>Imediato</td>
                    <td>Só após contemplação</td>
                    <td>Imediato</td>
                  </tr>
                  <tr>
                    <td>Custo extra principal</td>
                    <td>Nenhum (gera desconto)</td>
                    <td>Taxa adm. + reajuste anual</td>
                    <td>Juros compostos (CET)</td>
                  </tr>
                  <tr>
                    <td>Melhor perfil</td>
                    <td>Quem já juntou o valor + reserva</td>
                    <td>Sem pressa ou com lance alto</td>
                    <td>Precisa agora com boa entrada</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section class="cc-panel-card" id="cambios">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">⚙</span>
              <h2>Entenda os tipos de câmbio antes de escolher</h2>
            </div>
            <p class="section-meta">
              Baseado no vídeo de <strong>Leia o Anuncio Até O Final.</strong>:
              <a [href]="videoAt('rQj6ooKC0sc', 65)" target="_blank" rel="noopener noreferrer">01:05</a> ·
              <a [href]="videoAt('rQj6ooKC0sc', 198)" target="_blank" rel="noopener noreferrer">03:18</a> ·
              <a [href]="videoAt('rQj6ooKC0sc', 519)" target="_blank" rel="noopener noreferrer">08:39</a> ·
              <a [href]="videoAt('rQj6ooKC0sc', 1034)" target="_blank" rel="noopener noreferrer">17:14</a>.
            </p>
            <div class="step-grid">
              @for (gb of gearboxes; track gb.name) {
                <div class="step-tile">
                  <div class="tile-head">
                    <strong>{{ gb.name }}</strong>
                    <span class="cc-tone-pill" [class]="'cc-tone-pill--' + gb.tone">{{ gb.badge }}</span>
                  </div>
                  <p>{{ gb.description }}</p>
                </div>
              }
            </div>
          </section>

          <section class="cc-panel-card" id="erros">
            <div class="cc-panel-head">
              <span class="cc-panel-icon" aria-hidden="true">✓</span>
              <h2>Economia inteligente vs. economia burra</h2>
            </div>
            <p class="section-meta">
              Resumo dos vídeos
              <a href="https://youtu.be/reHYuBjJieQ" target="_blank" rel="noopener noreferrer">Essa economia é inteligente ou burra? ↗</a> e
              <a href="https://youtu.be/fwZDLywMTIk" target="_blank" rel="noopener noreferrer">O maior erro comprando carro ↗</a>
              (Leia o Anuncio Até O Final.).
            </p>
            <div class="cc-proscons-grid">
              <div class="cc-pc-box cc-pc-box--pros">
                <h3>Economia inteligente</h3>
                <ul>
                  <li>Pagar laudo cautelar e vistoria pré-compra com mecânico antes de transferir o dinheiro.</li>
                  <li>Usar óleo e fluidos exatamente na especificação do fabricante (evita borra e quebra cara).</li>
                  <li>Escolher versões mecânicas conhecidas e confiáveis em vez de focar apenas em “luxo barato”.</li>
                  <li>Fazer manutenção preventiva antes que um item simples leve junto motor ou câmbio.</li>
                </ul>
              </div>
              <div class="cc-pc-box cc-pc-box--cons">
                <h3>Economia burra e o maior erro</h3>
                <ul>
                  <li><strong>O maior erro:</strong> comprar por emoção ou pressa, sem pesquisar histórico e sem reserva financeira.</li>
                  <li>Ir atrás do anúncio mais barato da internet sem checar procedência, estrutura e histórico de óleo.</li>
                  <li>Colocar óleo fora de especificação, peças paralelas ruins ou água pura no radiador para “economizar”.</li>
                  <li>Assumir parcelas que sufocam o orçamento e impedem manter revisões e seguro em dia.</li>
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
              <a [href]="videoAt('UsMnP3VKmJE', 372)" target="_blank" rel="noopener noreferrer">06:12</a> ·
              <a [href]="videoAt('UsMnP3VKmJE', 429)" target="_blank" rel="noopener noreferrer">07:09</a> ·
              <a [href]="videoAt('UsMnP3VKmJE', 611)" target="_blank" rel="noopener noreferrer">10:11</a> ·
              <a [href]="videoAt('UsMnP3VKmJE', 967)" target="_blank" rel="noopener noreferrer">16:07</a>
              + dicas de garimpo no
              <a href="https://youtu.be/MKU-ISC31AA" target="_blank" rel="noopener noreferrer">vídeo de Marketplace ↗</a>.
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
            <p class="section-meta">Pontos de alerta abordados entre 17:10 e 24:35 (carro de review).</p>
            <div class="alert-list">
              @for (flag of redFlags; track flag.title) {
                <div class="alert-item">
                  <div>
                    <h3>{{ flag.title }}</h3>
                    <p>{{ flag.description }}</p>
                  </div>
                  <a
                    class="ts-pill"
                    [href]="videoAt(flag.videoId, flag.seconds)"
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
            <p class="section-meta">Checklist baseado nos capítulos de 24:35 a 34:38 (carro de review).</p>
            <div class="alert-list">
              @for (point of inspectionPoints; track point.title) {
                <div class="alert-item">
                  <div>
                    <h3>{{ point.title }}</h3>
                    <p>{{ point.description }}</p>
                  </div>
                  <a
                    class="ts-pill"
                    [href]="videoAt(point.videoId, point.seconds)"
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
                Capítulo <a [href]="videoAt('UsMnP3VKmJE', 2079)" target="_blank" rel="noopener noreferrer">34:39</a>.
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
                Capítulo <a [href]="videoAt('UsMnP3VKmJE', 2232)" target="_blank" rel="noopener noreferrer">37:12</a>.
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
                Este guia foi estruturado a partir dos conteúdos dos canais
                <a href="https://www.youtube.com/@carrodereview" target="_blank" rel="noopener noreferrer">
                  <strong>carro de review (@carrodereview)</strong>
                </a>
                e
                <a href="https://www.youtube.com/@leiaoanuncioateofinal" target="_blank" rel="noopener noreferrer">
                  <strong>Leia o Anuncio Até O Final.</strong>
                </a>.
                Assista aos vídeos completos para conferir exemplos reais e explicações detalhadas.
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
    .guide { display: flex; flex-direction: column; gap: 20px; }
    .guide-hero__eyebrow { display: inline-block; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; color: var(--cc-primary); margin-bottom: 8px; }
    .guide-hero h1 { margin: 0 0 10px; font-size: clamp(28px, 3.6vw, 40px); font-weight: 800; letter-spacing: -1.1px; line-height: 1.08; color: #0d2430; }
    .guide-hero__lead { margin: 0 0 16px; max-width: 720px; font-size: 15.5px; color: var(--cc-text-secondary); }
    .credits-row { display: flex; flex-wrap: wrap; gap: 8px; }
    .credit-pill { display: inline-flex; align-items: center; gap: 7px; padding: 7px 13px; border-radius: 999px; background: #fdecec; color: #b42318; font-size: 12.5px; }
    .credit-pill:hover { background: #fbd5d5; }
    .guide-toc { margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--cc-divider); display: flex; flex-wrap: wrap; gap: 8px; }
    .guide-toc button { border: 1px solid #e3eaf0; background: #f8fafc; color: #334155; border-radius: 999px; padding: 6px 13px; font: 700 12.5px var(--cc-font-body); cursor: pointer; }
    .guide-toc button:hover { border-color: #0d2430; color: #0d2430; }
    .video-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 18px; }
    .vid-card { border: 1px solid #e6edf2; border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; background: #fff; transition: transform 0.16s ease, box-shadow 0.16s ease; }
    .vid-card:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(13, 36, 48, 0.08); }
    .vid-card__thumb { position: relative; aspect-ratio: 16 / 9; background: #0d2430; }
    .vid-card__thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .vid-card__dur { position: absolute; right: 8px; bottom: 8px; padding: 3px 7px; border-radius: 6px; background: rgba(13, 36, 48, 0.88); color: #fff; font-size: 11px; font-weight: 700; }
    .vid-card__body { padding: 14px; display: flex; flex-direction: column; gap: 5px; flex: 1; }
    .vid-card__channel { font-size: 11px; font-weight: 700; color: var(--cc-primary); text-transform: uppercase; letter-spacing: 0.04em; }
    .vid-card__body h3 { margin: 0; font-size: 14.5px; font-weight: 800; color: #0d2430; line-height: 1.3; }
    .vid-card__body p { margin: 0; font-size: 12.5px; color: #475569; }
    .vid-card__cta { margin-top: auto; padding-top: 8px; font-size: 12px; font-weight: 700; color: var(--cc-primary); }
    .section-meta { margin: 6px 0 16px; font-size: 12.5px; color: var(--cc-text-muted); }
    .section-meta a { color: #3458bd; font-weight: 700; }
    .section-meta a:hover { text-decoration: underline; }
    .step-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .step-tile { background: #f4f7fa; border-radius: 12px; padding: 16px 18px; }
    .step-tile > strong { display: block; font-family: var(--cc-font-display); font-size: 14.5px; color: #0d2430; margin-bottom: 5px; }
    .tile-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
    .tile-head strong { font-family: var(--cc-font-display); font-size: 14.5px; color: #0d2430; }
    .step-tile p { margin: 0; font-size: 13px; color: #475569; line-height: 1.5; }
    .alert-list { display: flex; flex-direction: column; gap: 10px; }
    .alert-item { display: flex; align-items: center; justify-content: space-between; gap: 16px; border: 1px solid #e6edf2; border-radius: 12px; padding: 14px 18px; background: #fff; }
    .alert-item h3 { margin: 0 0 3px; font-size: 14.5px; font-weight: 800; color: #0d2430; }
    .alert-item p { margin: 0; font-size: 13px; color: #475569; }
    .ts-pill { flex-shrink: 0; padding: 5px 11px; border-radius: 999px; background: #eef2ff; color: #3458bd; font-size: 11.5px; font-weight: 700; white-space: nowrap; }
    .clean-list { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; font-size: 13.5px; color: #334155; }
    .guide-credit-box { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; background: #f0f9f4; border-color: #c7e8d6; }
    .guide-credit-box h2 { margin: 0 0 6px; font-size: 18px; font-weight: 800; color: #0d2430; }
    .guide-credit-box p { margin: 0; max-width: 650px; font-size: 13.5px; color: #334155; }
    .guide-credit-box a strong { color: var(--cc-primary); }
    @media (max-width: 960px) { .video-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 720px) { .video-grid, .step-grid { grid-template-columns: 1fr; } .alert-item { flex-direction: column; align-items: flex-start; gap: 8px; } }
  `,
})
export class BuyingGuidePage implements OnInit {
  private readonly seo = inject(SeoService);
  private readonly document = inject(DOCUMENT);

  protected readonly toc = [
    { id: 'parte-0', label: '0. Hora certa' },
    { id: 'pagamento', label: 'Consórcio vs. Financiamento' },
    { id: 'cambios', label: 'Câmbios' },
    { id: 'erros', label: 'Economia & Erros' },
    { id: 'parte-1', label: '1. Pesquisa e FIPE' },
    { id: 'alertas', label: 'Armadilhas' },
    { id: 'parte-2', label: '2. Avaliar o carro' },
    { id: 'pos-compra', label: '3 e 4. Pós-compra' },
  ];

  protected readonly videos: readonly GuideVideo[] = [
    {
      id: 'UsMnP3VKmJE',
      channel: 'carro de review',
      title: 'como comprar um carro: o guia definitivo',
      url: 'https://youtu.be/UsMnP3VKmJE',
      duration: '40:57',
      summary: 'Guia completo: decisão de compra, FIPE, negociação, armadilhas, avaliação presencial, transferência e pós-compra.',
    },
    {
      id: 'MKU-ISC31AA',
      channel: 'carro de review',
      title: 'COMO PROCURAR SEU PRIMEIRO CARRO NO MARKETPLACE',
      url: 'https://youtu.be/MKU-ISC31AA',
      duration: '22:33',
      summary: 'Dicas práticas de garimpo em marketplaces para filtrar oportunidades e fugir de anúncios suspeitos.',
    },
    {
      id: 'rQj6ooKC0sc',
      channel: 'Leia o Anuncio Até O Final.',
      title: 'AULA DE CAMBIOS E CONSELHOS MÁGICOS SOBRE COMO ESCOLHER SEU PRIMEIRO CARRO.',
      url: 'https://youtu.be/rQj6ooKC0sc',
      duration: '19:33',
      summary: 'Explicação direta sobre câmbios (manual, CVT, automático, AL4, Dualogic, GSR e PowerShift) e dicas para iniciantes.',
    },
    {
      id: 'reHYuBjJieQ',
      channel: 'Leia o Anuncio Até O Final.',
      title: 'Essa economia é inteligente ou burra?',
      url: 'https://youtu.be/reHYuBjJieQ',
      duration: '30:26',
      summary: 'Quando economizar faz sentido e quando tentar pagar barato em óleo, peças ou anúncio vira prejuízo maior.',
    },
    {
      id: 'fwZDLywMTIk',
      channel: 'Leia o Anuncio Até O Final.',
      title: 'O MAIOR ERRO QUE VOCÊ PODE COMETER COMPRANDO CARRO.',
      url: 'https://youtu.be/fwZDLywMTIk',
      duration: '31:09',
      summary: 'Alertas essenciais para não comprar por impulso e evitar os erros mais caros na hora de escolher um usado.',
    },
  ];

  protected readonly gearboxes: readonly GearboxCard[] = [
    { name: 'Manual', badge: 'Mais seguro', tone: 'low', description: 'Manutenção barata, simples e ideal para primeiro carro ou quem quer menor risco de oficina.' },
    { name: 'Automático convencional', badge: 'Avalie a caixa', tone: 'medium', description: 'Conversor de torque moderno (ex.: Aisin 6M) é excelente; cuidado com caixas antigas de 4 marchas como AL4/AT8.' },
    { name: 'CVT', badge: 'Exige histórico', tone: 'medium', description: 'Confortável e econômico na cidade (Honda, Toyota, Nissan), mas exige troca preventiva do fluido específico.' },
    { name: 'Automatizados', badge: 'Evite no 1º carro', tone: 'high', description: 'Dualogic, i-Motion, GSR, Easytronic e PowerShift têm maior risco de trancos e reparos caros em carros usados.' },
  ];

  protected readonly redFlags: readonly TimestampItem[] = [
    { title: 'IPVA atrasado e multas', description: 'Pesquise débitos antes de negociar e desconte tudo corretamente em contrato — nunca compre só na palavra.', timestamp: '17:10', videoId: 'UsMnP3VKmJE', seconds: 1030 },
    { title: 'Dupla transferência, sem recibo ou em nome de falecido', description: 'Risco alto de dor de cabeça jurídica e carro travado sem conseguir passar para o seu nome.', timestamp: '17:47', videoId: 'UsMnP3VKmJE', seconds: 1067 },
    { title: 'Ex-carro de locadora', description: 'Pode ter rodado muito em pouco tempo com manutenção básica; exija laudo cautelar e compare com o preço pedido.', timestamp: '19:24', videoId: 'UsMnP3VKmJE', seconds: 1164 },
    { title: 'Carro de repasse', description: 'Vendido sem garantia e geralmente sem revisão; só vale a pena se você entender bem de mecânica e assumir o risco.', timestamp: '20:13', videoId: 'UsMnP3VKmJE', seconds: 1213 },
    { title: 'Carro de leilão', description: 'Entenda a diferença entre financeira e média/grande monta — afeta seguro, liquidez e valor real de revenda.', timestamp: '21:00', videoId: 'UsMnP3VKmJE', seconds: 1260 },
  ];

  protected readonly inspectionPoints: readonly TimestampItem[] = [
    { title: 'Procedência', description: 'Verifique histórico de donos, notas fiscais, manual e carimbos de revisão antes de olhar só aparência.', timestamp: '26:35', videoId: 'UsMnP3VKmJE', seconds: 1595 },
    { title: 'Quilometragem real', description: 'Compare o número no painel com o desgaste natural de volante, pedais, manopla e bancos.', timestamp: '26:55', videoId: 'UsMnP3VKmJE', seconds: 1615 },
    { title: 'Estado de conservação vs. avarias estéticas', description: 'Pequenos ralados são fáceis de resolver; desleixo mecânico generalizado sai muito mais caro.', timestamp: '28:05', videoId: 'UsMnP3VKmJE', seconds: 1685 },
    { title: 'Danos estruturais', description: 'Observe alinhamento de portas, capô, porta-malas e longarinas — prefira sempre laudo cautelar independente.', timestamp: '30:23', videoId: 'UsMnP3VKmJE', seconds: 1823 },
    { title: 'Sinais de enchente', description: 'Cheque cheiro de mofo, oxidação sob os bancos, lama em cantos escondidos e falhas elétricas.', timestamp: '31:31', videoId: 'UsMnP3VKmJE', seconds: 1891 },
    { title: 'Carros modificados e checagem final', description: 'Avalie se alterações foram bem feitas e faça vistoria com mecânico de confiança antes de fechar negócio.', timestamp: '31:50', videoId: 'UsMnP3VKmJE', seconds: 1910 },
  ];

  ngOnInit(): void {
    this.seo.updatePage({
      title: 'Como comprar um carro usado: guia passo a passo | ConfereCar',
      description: 'Guia prático com base nos vídeos de carro de review e Leia o Anuncio Até O Final., incluindo câmbios, erros comuns e consórcio vs. financiamento.',
    });
  }

  protected videoAt(videoId: string, seconds: number): string {
    return `https://youtu.be/${videoId}?t=${seconds}`;
  }

  protected scrollTo(id: string): void {
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
