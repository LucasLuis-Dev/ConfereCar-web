import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'carros/:brandSlug/:generationSlug/checklist',
    renderMode: RenderMode.Server,
  },
  {
    path: 'carros/:brandSlug/:generationSlug',
    renderMode: RenderMode.Server,
  },
  {
    path: '**',
    renderMode: RenderMode.Server,
  },
];
