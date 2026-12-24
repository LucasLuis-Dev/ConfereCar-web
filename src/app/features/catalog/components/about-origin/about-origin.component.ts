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
          <h2>Nascido na saga do primeiro carro</h2>
          <p>
            Tudo começou quando decidi comprar meu primeiro carro. Pesquisando modelos, motores,
            câmbios e relatos de donos, acabei imergindo de cabeça no mundo automotivo — gostei
            tanto que hoje esse virou um dos meus principais hobbies.
          </p>
          <p>
            Nessa jornada percebi como muita gente acaba fazendo uma compra ruim simplesmente por
            não ter acesso fácil ao conhecimento necessário: seja por escolher uma versão com
            problemas crônicos, seja por não fazer uma análise melhor na hora de ver o carro.
            O <strong>ConfereCar</strong> nasceu para reunir isso de forma simples, direta e
            acessível para ajudar quem está prestes a fechar negócio.
          </p>
          <a routerLink="/guia-de-compra" class="cc-btn cc-btn-primary about__cta">
            Ler guia de compra →
          </a>
        </div>

        <div class="about__pillars">
          <article class="pillar">
            <span class="pillar__icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <div>
              <h3>Escolha consciente</h3>
              <p>Fichas separadas por geração e motorização para comparar o que realmente importa.</p>
            </div>
          </article>

          <article class="pillar">
            <span class="pillar__icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </span>
            <div>
              <h3>Análise na hora da compra</h3>
              <p>Checklist pré-compra no celular e alertas reais para avaliar o carro presencialmente.</p>
            </div>
          </article>

          <article class="pillar">
            <span class="pillar__icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <div>
              <h3>De entusiasta para quem vai comprar</h3>
              <p>Linguagem simples e direta para evitar dores de cabeça e gastos inesperados.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  `,
  styles: `
    .about {
      margin-top: 52px;
      scroll-margin-top: 84px;
    }
    .about__card {
      background: #f8fafc;
      border: 1px solid #e6edf2;
      border-radius: 20px;
      padding: 40px 42px;
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 36px;
      align-items: center;
    }
    .about__eyebrow {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--cc-primary);
      margin-bottom: 10px;
    }
    .about__story h2 {
      margin: 0 0 14px;
      font-size: clamp(24px, 3vw, 30px);
      font-weight: 800;
      letter-spacing: -0.8px;
      line-height: 1.15;
      color: #0d2430;
    }
    .about__story p {
      margin: 0 0 14px;
      font-size: 14.5px;
      line-height: 1.65;
      color: #475569;
    }
    .about__story strong {
      color: #0d2430;
    }
    .about__cta {
      margin-top: 8px;
      border-radius: 10px;
      padding: 11px 20px;
    }
    .about__pillars {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .pillar {
      background: #ffffff;
      border: 1px solid #e6edf2;
      border-radius: 14px;
      padding: 16px 18px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      box-shadow: 0 4px 12px rgba(13, 36, 48, 0.03);
    }
    .pillar__icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: #e8f6ef;
      color: #16845b;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .pillar h3 {
      margin: 0 0 3px;
      font-size: 14.5px;
      font-weight: 800;
      color: #0d2430;
    }
    .pillar p {
      margin: 0;
      font-size: 13px;
      line-height: 1.48;
      color: #64748b;
    }
    @media (max-width: 900px) {
      .about__card {
        grid-template-columns: 1fr;
        padding: 28px 24px;
        gap: 24px;
      }
    }
  `,
})
export class AboutOriginComponent {}
