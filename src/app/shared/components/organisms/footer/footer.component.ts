import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'cc-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="cc-footer">
      <div class="cc-container cc-footer__inner">
        <div class="cc-footer__grid">
          <div class="cc-footer__brand-col">
            <a routerLink="/" class="cc-footer__logo" aria-label="ConfereCar início">
              <span class="cc-footer__mark" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/>
                  <path d="m9 12 2 2 4-4"/>
                </svg>
              </span>
              <span>Confere<span class="accent">Car</span></span>
            </a>
            <p class="cc-footer__tagline">
              Inteligência prática para comprar carros usados no Brasil sem surpresas na oficina.
            </p>
          </div>

          <div class="cc-footer__col">
            <h3>Explorar</h3>
            <a routerLink="/">Descobrir modelos</a>
            <a routerLink="/guia-de-compra">Guia de compra</a>
            <a routerLink="/guia-de-motores">Guia de motores</a>
            <a routerLink="/" fragment="orcamento" (click)="scrollIfHome($event, 'orcamento')">Por orçamento</a>
            <a routerLink="/" fragment="modelos" (click)="scrollIfHome($event, 'modelos')">Mais buscados</a>
            <a routerLink="/" fragment="canais" (click)="scrollIfHome($event, 'canais')">Canais recomendados</a>
          </div>

          <div class="cc-footer__col">
            <h3>Atalhos de busca</h3>
            <a routerLink="/" [queryParams]="{ q: 'Onix' }">Chevrolet Onix</a>
            <a routerLink="/" [queryParams]="{ q: 'Punto' }">Fiat Punto</a>
            <a routerLink="/" [queryParams]="{ q: 'Corolla' }">Toyota Corolla</a>
            <a routerLink="/" [queryParams]="{ q: 'Gol' }">Volkswagen Gol</a>
          </div>

          <div class="cc-footer__col">
            <h3>Sobre</h3>
            <a routerLink="/" fragment="sobre" (click)="scrollIfHome($event, 'sobre')">Sobre o projeto</a>
            <a routerLink="/carros/toyota/corolla-2-0-xei-2013/checklist">Checklist pré-compra</a>
            <a routerLink="/carros/honda/fit-1-4-ivtec-2012">Raio-X de exemplo</a>
            <span class="cc-footer__muted">Dados FIPE e cestas de referência</span>
          </div>
        </div>

        <div class="cc-footer__bottom">
          <p>
            Preços de peças e Tabela FIPE são referências informativas atualizadas periodicamente. Não substituem inspeção mecânica presencial.
          </p>
          <span>© 2026 ConfereCar</span>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .cc-footer {
      background: #0f1923;
      color: rgba(255, 255, 255, 0.78);
      padding: 46px 0 28px;
      margin-top: 56px;
    }
    .cc-footer__grid {
      display: grid;
      grid-template-columns: 1.6fr 1fr 1fr 1fr;
      gap: 32px;
      padding-bottom: 32px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .cc-footer__logo {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      font-family: var(--cc-font-display);
      font-weight: 800;
      font-size: 21px;
      letter-spacing: -0.7px;
      color: #ffffff;
    }
    .cc-footer__mark {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      background: var(--cc-primary);
      color: #ffffff;
      display: grid;
      place-items: center;
    }
    .accent {
      color: var(--cc-mint);
    }
    .cc-footer__tagline {
      margin: 12px 0 0;
      max-width: 280px;
      font-size: 13px;
      line-height: 1.55;
      color: rgba(255, 255, 255, 0.58);
    }
    .cc-footer__col {
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .cc-footer__col h3 {
      margin: 0 0 4px;
      font-size: 12.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #ffffff;
    }
    .cc-footer__col a,
    .cc-footer__muted {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.62);
      transition: color 0.15s ease;
    }
    .cc-footer__col a:hover {
      color: var(--cc-mint);
    }
    .cc-footer__bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      padding-top: 20px;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.48);
    }
    .cc-footer__bottom p {
      margin: 0;
    }
    @media (max-width: 900px) {
      .cc-footer__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 650px) {
      .cc-footer__grid {
        grid-template-columns: 1fr;
        gap: 24px;
      }
    }
  `,
})
export class FooterComponent {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  protected scrollIfHome(event: Event, sectionId: string): void {
    const path = this.router.url.split('?')[0].split('#')[0];
    if (path === '/' || path === '') {
      const target = this.document.getElementById(sectionId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
}
