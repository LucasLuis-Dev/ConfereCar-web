import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

type ChannelCategory = 'all' | 'reviews' | 'mecanica';

interface AutomotiveChannel {
  readonly name: string;
  readonly handle: string;
  readonly avatarUrl: string;
  readonly subscribers: string;
  readonly description: string;
  readonly category: Exclude<ChannelCategory, 'all'>;
  readonly categoryLabel: string;
}

interface CategoryTab {
  readonly id: ChannelCategory;
  readonly label: string;
}

const CHANNELS: readonly AutomotiveChannel[] = [
  {
    name: 'Carro Chefe',
    handle: '@CarroChefe',
    avatarUrl: '/images/channels/carrochefe.jpg',
    subscribers: '1,75 mi',
    description: 'Avaliações diárias e análises do mercado automotivo.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'Meu Carro LifeStyle',
    handle: '@meucarrolifestyle',
    avatarUrl: '/images/channels/meucarrolifestyle.jpg',
    subscribers: '1,69 mi',
    description: 'Análises, custo-benefício, comparativos e dicas práticas sobre carros usados no Brasil.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'Generoso TV',
    handle: '@GenerosoTV',
    avatarUrl: '/images/channels/generosotv.jpg',
    subscribers: '499 mil',
    description: 'Custo-benefício, manutenção, problemas crônicos e comparativos de novos e usados.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'carro de review',
    handle: '@carrodereview',
    avatarUrl: '/images/channels/carrodereview.jpg',
    subscribers: '176 mil',
    description: 'Reviews de carros comuns.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'Tudo de carro',
    handle: '@Tudodecarro',
    avatarUrl: '/images/channels/tudodecarro.jpg',
    subscribers: '112 mil',
    description: 'Avaliações, histórias e curiosidades automotivas.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'Superfast',
    handle: '@Superfastbr',
    avatarUrl: '/images/channels/superfastbr.jpg',
    subscribers: '112 mil',
    description: 'Análises e conteúdo automotivo geral.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'MCars Oficial',
    handle: '@Mcarsoficial',
    avatarUrl: '/images/channels/mcarsoficial.jpg',
    subscribers: '1,42 mil',
    description: 'Carros usados que valem a pena, custos reais e dicas de manutenção.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'Edumartins Car',
    handle: '@edumartinscar',
    avatarUrl: '/images/channels/edumartinscar.jpg',
    subscribers: '337 mil',
    description: 'Conteúdo automotivo, avaliações e mercado.',
    category: 'reviews',
    categoryLabel: 'Reviews e usados',
  },
  {
    name: 'Auto Super',
    handle: '@AutosuperBr',
    avatarUrl: '/images/channels/autosuperbr.jpg',
    subscribers: '1,61 mi',
    description: 'Conteúdo para entusiastas de carros.',
    category: 'mecanica',
    categoryLabel: 'Mecânica e entusiastas',
  },
  {
    name: 'ACF',
    handle: '@acfperformance',
    avatarUrl: '/images/channels/acfperformance.jpg',
    subscribers: '1,46 mi',
    description: 'Oficina preparadora paulistana, diários de bordo e projetos.',
    category: 'mecanica',
    categoryLabel: 'Mecânica e entusiastas',
  },
  {
    name: 'Ivan Cobacho',
    handle: '@IvanluisCobacho',
    avatarUrl: '/images/channels/ivanluiscobacho.jpg',
    subscribers: '6,74 mil',
    description: 'Manutenção, preparação, guias de pré-compra e bastidores de oficinas.',
    category: 'mecanica',
    categoryLabel: 'Mecânica e entusiastas',
  },
];

@Component({
  selector: 'cc-enthusiast-channels',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="channels" id="canais" aria-label="Canais automotivos recomendados">
      <div class="channels__head">
        <div>
          <h2>Canais automotivos recomendados</h2>
          <p>Curadoria para entusiastas aprofundarem em reviews, mercado, mecânica e projetos.</p>
        </div>

        <div class="channels__tabs" role="tablist" aria-label="Filtrar canais por categoria">
          @for (tab of tabs; track tab.id) {
            <button
              type="button"
              role="tab"
              class="channels__tab"
              [class.is-active]="activeCategory() === tab.id"
              [attr.aria-selected]="activeCategory() === tab.id"
              (click)="activeCategory.set(tab.id)"
            >
              {{ tab.label }}
            </button>
          }
        </div>
      </div>

      <div class="channels__grid">
        @for (channel of filteredChannels(); track channel.handle) {
          <a
            class="ch-card"
            [href]="'https://www.youtube.com/' + channel.handle"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div class="ch-card__top">
              <img
                class="ch-card__avatar"
                [src]="channel.avatarUrl"
                [alt]="'Logo do canal ' + channel.name"
                loading="lazy"
              />

              <div class="ch-card__identity">
                <h3>{{ channel.name }}</h3>
                <span>{{ channel.handle }}</span>
              </div>

              <span class="ch-card__subs">{{ channel.subscribers }}</span>
            </div>

            <p class="ch-card__desc">{{ channel.description }}</p>

            <div class="ch-card__foot">
              <span class="ch-card__tag">{{ channel.categoryLabel }}</span>
              <span class="ch-card__cta">Ver no YouTube ↗</span>
            </div>
          </a>
        }
      </div>
    </section>
  `,
  styles: `
    .channels {
      margin-top: 52px;
      padding-top: 36px;
      border-top: 1px solid var(--cc-divider);
      scroll-margin-top: 84px;
    }
    .channels__head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 20px;
    }
    .channels__head h2 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      letter-spacing: -0.6px;
      color: #0d2430;
    }
    .channels__head p {
      margin: 3px 0 0;
      font-size: 13.5px;
      color: var(--cc-text-muted);
    }
    .channels__tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .channels__tab {
      border: 1px solid #e3eaf0;
      background: #ffffff;
      color: var(--cc-text-secondary);
      border-radius: 999px;
      padding: 7px 14px;
      font-family: var(--cc-font-body);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .channels__tab:hover {
      border-color: #cbd5e1;
      color: #0d2430;
    }
    .channels__tab.is-active {
      background: #0d2430;
      border-color: #0d2430;
      color: #ffffff;
    }
    .channels__grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
    }
    .ch-card {
      background: #ffffff;
      border: 1px solid #e6edf2;
      border-radius: 16px;
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: 0 4px 14px rgba(13, 36, 48, 0.03);
      animation: ccCardIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.22s ease;
    }
    .ch-card:hover {
      transform: translateY(-4px);
      border-color: #bfd3cb;
      box-shadow: 0 14px 30px rgba(13, 36, 48, 0.09);
    }
    .ch-card__top {
      display: flex;
      align-items: center;
      gap: 11px;
    }
    .ch-card__avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid #e6edf2;
      background: #f1f5f8;
      flex-shrink: 0;
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ch-card:hover .ch-card__avatar {
      transform: scale(1.08);
    }
    .ch-card__identity {
      min-width: 0;
      flex: 1;
    }
    .ch-card__identity h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 800;
      color: #0d2430;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ch-card__identity span {
      display: block;
      font-size: 12px;
      color: var(--cc-text-muted);
    }
    .ch-card__subs {
      flex-shrink: 0;
      padding: 3px 9px;
      border-radius: 999px;
      background: #f1f5f8;
      color: #0d2430;
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
    }
    .ch-card__desc {
      margin: 0;
      font-size: 13px;
      line-height: 1.48;
      color: #475569;
    }
    .ch-card__foot {
      margin-top: auto;
      padding-top: 10px;
      border-top: 1px solid var(--cc-divider);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ch-card__tag {
      font-size: 11px;
      font-weight: 600;
      color: var(--cc-text-secondary);
      background: #f4f7fa;
      padding: 3px 9px;
      border-radius: 6px;
    }
    .ch-card__cta {
      font-size: 12px;
      font-weight: 700;
      color: var(--cc-primary);
      display: inline-block;
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .ch-card:hover .ch-card__cta {
      transform: translate(2px, -1px);
    }
    @media (max-width: 1000px) {
      .channels__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
    @media (max-width: 650px) {
      .channels__grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class EnthusiastChannelsComponent {
  protected readonly activeCategory = signal<ChannelCategory>('all');

  protected readonly tabs: readonly CategoryTab[] = [
    { id: 'all', label: 'Todos (11)' },
    { id: 'reviews', label: 'Reviews e usados' },
    { id: 'mecanica', label: 'Mecânica e entusiastas' },
  ];

  protected readonly filteredChannels = computed(() => {
    const selected = this.activeCategory();
    if (selected === 'all') {
      return CHANNELS;
    }
    return CHANNELS.filter((ch) => ch.category === selected);
  });
}
