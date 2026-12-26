import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'cc-about-origin',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="about" id="sobre" aria-label="Sobre o projeto ConfereCar">
      <div class="about__card">
        <div class="about__story">
          <span class="about__eyebrow">SOBRE O PROJETO</span>
          <h2>
            Nascido na saga<br />
            do <span class="about__accent">primeiro carro.</span>
          </h2>
          <p>
            Quando decidi comprar meu primeiro carro, fui atrás de modelos, motores, câmbios e
            relatos de donos. A pesquisa virou hobby. Mas ficou claro como era difícil encontrar,
            num só lugar, o que eu precisava saber antes de fechar negócio.
          </p>
          <p>
            Criei o <strong>ConfereCar</strong> para reunir essas informações em linguagem simples:
            o que muda de uma versão para outra, quanto custa manter o carro e o que conferir na
            visita.
          </p>
          <a routerLink="/guia-de-compra" class="about__cta">
            Ler guia de compra <span aria-hidden="true">→</span>
          </a>
        </div>

        <aside class="about__panel" aria-label="Como o ConfereCar ajuda">
          <svg
            class="about__road"
            viewBox="0 0 180 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M180 18H132C112 18 100 30 100 50V56C100 72 89 82 72 82H20"
              stroke="rgba(182, 242, 216, 0.16)"
              stroke-width="1.5"
              stroke-linecap="round"
            />
            <path
              d="M180 56H140C132 56 128 60 128 68V70C128 96 110 114 82 114H20"
              stroke="rgba(182, 242, 216, 0.16)"
              stroke-width="1.5"
              stroke-linecap="round"
            />
            <path
              d="M180 37H136C122 37 114 45 114 59V63C114 84 99 98 77 98H20"
              stroke="rgba(182, 242, 216, 0.14)"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-dasharray="7 7"
            />
          </svg>

          <p class="about__panel-title">Como o ConfereCar ajuda</p>

          <div class="about__pillars">
            <article class="pillar">
              <span class="pillar__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="11" cy="11" r="7.5" />
                  <path d="m20 20-3.8-3.8" />
                </svg>
              </span>
              <div>
                <h3>Escolha consciente</h3>
                <p>Compare gerações e motores. Um mesmo modelo pode ter versões bem diferentes.</p>
              </div>
            </article>

            <article class="pillar">
              <span class="pillar__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="8" y="3" width="8" height="4" rx="1" />
                  <path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" />
                  <path d="m9 12 1.5 1.5L13 11" />
                  <path d="M15 12h1" />
                  <path d="m9 16 1.5 1.5L13 15" />
                  <path d="M15 16h1" />
                </svg>
              </span>
              <div>
                <h3>Análise na hora da compra</h3>
                <p>Abra o checklist no celular e saiba o que observar durante a visita.</p>
              </div>
            </article>

            <article class="pillar">
              <span class="pillar__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 22s7.5-3.8 7.5-9.5V5.5L12 2.5l-7.5 3v7C4.5 18.2 12 22 12 22z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </span>
              <div>
                <h3>De entusiasta para quem vai comprar</h3>
                <p>Entenda os riscos e os custos sem precisar falar a língua da oficina.</p>
              </div>
            </article>
          </div>
        </aside>
      </div>
    </section>
  `,
  styles: `
    .about {
      margin-top: 52px;
      scroll-margin-top: 84px;
    }
    .about__card {
      background: #f2f7f4;
      border: 1px solid #e1ebe5;
      border-radius: 24px;
      padding: 52px 54px;
      display: grid;
      grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.96fr);
      gap: 48px;
      align-items: center;
    }
    .about__eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: #147a52;
      margin-bottom: 16px;
    }
    .about__eyebrow::before {
      content: '';
      width: 24px;
      height: 2px;
      border-radius: 999px;
      background: #147a52;
    }
    .about__story h2 {
      margin: 0 0 22px;
      font-size: clamp(32px, 4vw, 48px);
      font-weight: 800;
      letter-spacing: -1.6px;
      line-height: 1.06;
      color: #0d2430;
    }
    .about__accent {
      color: #147a52;
    }
    .about__story p {
      margin: 0 0 16px;
      max-width: 470px;
      font-size: 15px;
      line-height: 1.65;
      color: #465866;
    }
    .about__story strong {
      color: #0d2430;
    }
    .about__cta {
      margin-top: 12px;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 13px 22px;
      border-radius: 12px;
      background: #147a52;
      color: #ffffff;
      font-family: var(--cc-font-display);
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      transition: background-color 0.15s ease, transform 0.15s ease;
    }
    .about__cta:hover {
      background: #0f6845;
      transform: translateY(-1px);
    }
    .about__cta span {
      display: inline-block;
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .about__cta:hover span {
      transform: translateX(4px);
    }
    .about__panel {
      position: relative;
      overflow: hidden;
      background: linear-gradient(155deg, #0b2d23 0%, #08221a 100%);
      border-radius: 20px;
      padding: 34px 34px 30px;
      box-shadow: 0 18px 36px rgba(8, 34, 26, 0.14);
    }
    .about__road {
      position: absolute;
      top: 0;
      right: 0;
      width: 175px;
      height: auto;
      pointer-events: none;
    }
    .about__panel-title {
      position: relative;
      z-index: 1;
      margin: 0 0 24px;
      font-family: var(--cc-font-display);
      font-size: 13.5px;
      font-weight: 700;
      color: #9ae8c6;
    }
    .about__pillars {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
    }
    .pillar {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 20px 0;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .pillar:hover {
      transform: translateX(4px);
    }
    .pillar:first-child {
      padding-top: 0;
      border-top: 0;
    }
    .pillar:last-child {
      padding-bottom: 0;
    }
    .pillar__icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.09);
      color: #c8f5e1;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .pillar h3 {
      margin: 0 0 5px;
      font-size: 15.5px;
      font-weight: 800;
      color: #ffffff;
    }
    .pillar p {
      margin: 0;
      font-size: 13.5px;
      line-height: 1.5;
      color: rgba(226, 240, 234, 0.78);
    }
    @media (max-width: 960px) {
      .about__card {
        grid-template-columns: 1fr;
        padding: 34px 26px;
        gap: 28px;
      }
      .about__story p {
        max-width: none;
      }
    }
    @media (max-width: 600px) {
      .about__card {
        padding: 26px 20px;
      }
      .about__panel {
        padding: 26px 22px 24px;
      }
      .pillar {
        padding: 16px 0;
      }
    }
  `,
})
export class AboutOriginComponent {}
