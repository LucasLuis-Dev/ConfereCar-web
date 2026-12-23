import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { APP_CONFIG } from '../config/app-config.token';

export const apiBaseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.url.startsWith('/api/')) {
    const { apiBaseUrl } = inject(APP_CONFIG);
    const normalizedBase = apiBaseUrl.replace(/\/$/, '');
    return next(req.clone({ url: `${normalizedBase}${req.url}` }));
  }

  return next(req);
};
