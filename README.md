# ConfereCar Web (`ConfereCar-web`)

Frontend web da plataforma **ConfereCar** em **Angular 21 (Signals, Standalone Components e SCSS)**, focado em experiência fluida, SEO, páginas editoriais práticas e checklist pré-compra mobile-first.

- **Produção (Vercel):** https://confere-car-web.vercel.app
- **API conectada (via proxy `/api/:path*`):** https://conferecar-api.onrender.com
- **Documentação global e ADRs:** [ConfereCar-infra](https://github.com/LucasLuis-Dev/ConfereCar-infra)

## 1. Funcionalidades

- **Catálogo de Usados (`/`):** 79 gerações/motorizações de 12 marcas com busca textual, atalhos por orçamento, filtro por perfil de uso, paginação (12 itens por página) e menus flutuantes customizados (`cc-select` nas variantes `glass`, `light` e `ghost`).
- **Raio-X do Veículo (`/carros/:brandSlug/:generationSlug`):** ficha técnica, consumo, referência FIPE com faixa sugerida à vista, prós/contras, defeitos crônicos, cesta de manutenção, opiniões de donos com fonte clicável e vídeos de avaliação.
- **Checklist Pré-Compra (`/carros/:brandSlug/:generationSlug/checklist`):** roteiro mobile-first específico por geração com progresso salvo localmente (`localStorage`, SSR-safe).
- **Guia de Compra (`/guia-de-compra`):** 8 etapas práticas com **Calculadora de Orçamento Real**, **Simulador comparativo (À vista vs. Consórcio vs. Financiamento)**, exemplos de câmbios, alertas de golpes e consultas oficiais (baseado nos canais *Carro de Review* e *Leia o Anúncio Até o Final*).
- **Guia de Motores (`/guia-de-motores`):** 28 famílias de motores comuns no Brasil (`AP`, `EA111`, `EA211`, `Zetec Rocam`, `Ti-VCT/Dragon`, `D4D`, `K7M`, `K4M`, `SCe`, GM `Família I/II`, `CSS Prime`, `Fire`, `Firefly`, `E.torQ`, `HR16`, `THP` e mais) com busca e filtro por sincronismo (correia dentada, correia banhada a óleo e corrente).
- **Curadoria de Canais (`#canais`) e Origem do Projeto (`#sobre`):** 11 canais automotivos brasileiros com avatares oficiais e filtro por categoria.

## 2. Mapa de Rotas

| Rota | Feature | Descrição |
| :--- | :--- | :--- |
| `/` | `catalog` | Hero, busca, perfis, orçamento, catálogo paginado, canais e sobre. |
| `/carros/:brandSlug/:generationSlug` | `vehicle-detail` | Raio-X completo da geração/motorização. |
| `/carros/:brandSlug/:generationSlug/checklist` | `checklist` | Checklist pré-compra interativo. |
| `/guia-de-compra` | `buying-guide` | Guia editorial com calculadoras interativas e vídeos de referência. |
| `/guia-de-motores` | `engine-guide` | Guia comparativo de 28 famílias de motores. |

## 3. Estrutura de Arquivos

```text
src/
├── environments/
│   ├── environment.ts           # Dev local (apiBaseUrl: http://localhost:8080)
│   └── environment.prod.ts      # Produção (apiBaseUrl: '' -> proxy Vercel /api/*)
├── styles.scss                  # Tokens globais, sistema de animações e estilos editoriais compartilhados
└── app/
    ├── core/
    │   ├── config/              # APP_CONFIG InjectionToken
    │   ├── guards/              # Route guards
    │   ├── interceptors/        # HTTP interceptors (base URL e erros RFC 7807)
    │   ├── models/              # Modelos globais (ApiError, PageResult)
    │   ├── services/            # SeoService e StorageService (SSR-safe)
    │   └── utils/               # Formatadores (BRL, km/L, labels de domínio)
    ├── shared/
    │   ├── components/
    │   │   ├── atoms/           # badge, brand-logo, custom-select (cc-select), spinner
    │   │   ├── molecules/       # empty-state, stat-card
    │   │   ├── organisms/       # footer, navbar
    │   │   └── templates/       # page-shell
    │   ├── directives/          # click-outside, scroll-reveal (ccReveal)
    │   ├── models/              # Enums compartilhados
    │   ├── pipes/               # brlCurrency, maintenanceTier
    │   └── validators/          # priceRangeValidator
    └── features/                # Feature-driven (routes + pages + components + facades)
        ├── catalog/
        ├── vehicle-detail/
        ├── checklist/
        ├── buying-guide/
        └── engine-guide/
```

## 4. Padrões de Engenharia do Frontend

- **3 arquivos por componente (`25/25`):** todo `@Component` mantém `.ts`, `.html` e `.scss` dedicados (`templateUrl` e `styleUrl`), sem templates ou estilos inline.
- **Budget de estilos:** `anyComponentStyle` com warning em `4 kB` e erro em `8 kB`; classes compartilhadas (`.cc-guide-*`, `.cc-engine-*`) e tokens de tema (`.cc-select`) ficam em `src/styles.scss`.
- **Acessibilidade e animações:** diretiva `ccReveal` (SSR-safe via `IntersectionObserver`), suporte a `prefers-reduced-motion`, navegação por teclado completa em `cc-select` (`↑`/`↓`, `Enter`, `Espaço`, `Esc`, `Tab`) e zero travessões (`—`) na interface.
- **Identidade visual:** componente `cc-brand-logo` com variantes automáticas `dark`/`light` (`logo-dark.png` e `logo-light.png`) e favicon em `public/favicon.png` / `public/favicon.ico`.

## 5. Executando Localmente

```bash
npm install
npm start
```

- **App local:** http://localhost:4200
- **API esperada:** `http://localhost:8080` (`ConfereCar-api`)

## 6. Testes e Build (Vercel)

```bash
npx ng test --watch=false   # Testes unitários (Vitest)
npm run build               # Build padrão Angular
npm run build:vercel        # Build produção + copia index.csr.html -> index.html
```

### Proxy de Produção (`vercel.json`)
Em produção, `environment.prod.ts` define `apiBaseUrl: ''` para chamadas same-origin `/api/*`. O `vercel.json` encaminha `/api/:path*` para `https://conferecar-api.onrender.com/api/:path*` e aplica fallback SPA `/(.*) -> /index.html`.
