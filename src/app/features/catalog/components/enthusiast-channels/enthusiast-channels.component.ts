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
    name: 'Leia o Anúncio Até o Final',
    handle: '@leiaoanuncioateofinal',
    avatarUrl: '/images/channels/leiaoanuncioateofinal.jpg',
    subscribers: '41,8 mil',
    description: 'Análises diretas de anúncios, tipos de câmbio, armadilhas e erros comuns na compra de usados.',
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
  templateUrl: './enthusiast-channels.component.html',
  styleUrl: './enthusiast-channels.component.scss',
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
