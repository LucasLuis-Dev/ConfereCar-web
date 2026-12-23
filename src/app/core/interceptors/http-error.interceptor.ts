import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/api-error.model';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const body = error.error as Partial<{ title: string; detail: string; status: number }> | null;
        const normalized: ApiError = {
          status: body?.status ?? error.status ?? 0,
          title: body?.title ?? 'Erro ao comunicar com o servidor',
          detail:
            body?.detail ??
            (error.status === 0
              ? 'Não foi possível conectar à API do ConfereCar.'
              : error.message),
          url: req.url,
        };
        return throwError(() => normalized);
      }

      return throwError(
        () =>
          ({
            status: 0,
            title: 'Erro inesperado',
            detail: 'Ocorreu uma falha inesperada ao processar a requisição.',
            url: req.url,
          }) satisfies ApiError,
      );
    }),
  );
