# ConfereCar Web (`ConfereCar-web`)

Frontend web do **ConfereCar** em **Angular 21 (SSR + Signals + Standalone Components + SCSS)**, focado em SEO, performance (Core Web Vitals) e checklist pré-compra mobile-first.

## 1. Estrutura de Arquivos

```text
src/app/
├── core/                      # Serviços globais, guards, interceptors, modelos e utils
│   ├── config/                # APP_CONFIG InjectionToken
│   ├── guards/                # Route guards (validação de slugs)
│   ├── interceptors/          # HTTP interceptors (base URL, erros RFC 7807)
│   ├── models/                # Modelos globais (ApiError, PageResult)
│   ├── services/              # StorageService (SSR-safe) e SeoService (meta + JSON-LD)
│   └── utils/                 # Formatadores (BRL, km/L, labels de domínio)
├── shared/                    # Reutilizáveis entre features
│   ├── components/            # Atomic Design (atoms, molecules, organisms, templates)
│   ├── directives/            # Diretivas (appClickOutside)
│   ├── pipes/                 # Pipes (brlCurrency, maintenanceTier)
│   ├── models/                # Enums de domínio compartilhados
│   └── validators/            # Validadores de formulário (priceRangeValidator)
└── features/                  # Feature-driven (com Signal Facades)
    ├── catalog/               # Catálogo e filtros por perfil (RF01, RF05)
    ├── vehicle-detail/        # Ficha técnica, defeitos, cesta e FIPE (RF01, RF03, RF04)
    └── checklist/             # Checklist pré-compra mobile-first (RF02)
```

## 2. Executando Localmente

```bash
npm install
npm start
```

- **App local:** http://localhost:4200
- **API esperada:** `http://localhost:8080` (`ConfereCar-api`)

## 3. Build SSR e Testes

```bash
npm run build
npm run serve:ssr:conferecar-web
npm test
```
