import { Injectable, inject, signal } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import { APP_CONFIG } from '../../../core/config/app-config.token';
import { ApiError } from '../../../core/models/api-error.model';
import { SeoService } from '../../../core/services/seo.service';
import { VehicleDetail } from '../models/vehicle-detail.model';
import { VehicleDetailApiService } from '../services/vehicle-detail-api.service';

@Injectable()
export class VehicleDetailFacade {
  private readonly api = inject(VehicleDetailApiService);
  private readonly seo = inject(SeoService);
  private readonly config = inject(APP_CONFIG);

  private readonly detailState = signal<VehicleDetail | null>(null);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);

  readonly detail = this.detailState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();

  load(brandSlug: string, generationSlug: string): void {
    this.loadingState.set(true);
    this.errorState.set(null);

    this.api
      .getDetail(brandSlug, generationSlug)
      .pipe(
        catchError((err: ApiError) => {
          this.errorState.set(
            err.status === 404
              ? 'Ficha técnica não encontrada para esta geração/motorização.'
              : (err.detail ?? 'Erro ao carregar os detalhes do veículo.'),
          );
          return of(null);
        }),
        finalize(() => this.loadingState.set(false)),
      )
      .subscribe((data) => {
        this.detailState.set(data);
        if (data) {
          this.applySeo(data);
        }
      });
  }

  private applySeo(detail: VehicleDetail): void {
    const s = detail.summary;
    const canonicalUrl = `${this.config.siteUrl}/carros/${s.brandSlug}/${s.generationSlug}`;
    this.seo.updatePage({
      title: `${s.brandName} ${s.displayName} | Defeitos Crônicos, Manutenção e FIPE | ConfereCar`,
      description: `Vale a pena comprar ${s.brandName} ${s.displayName}? Veja defeitos crônicos reais, consumo, cesta de manutenção e faixa de negociação FIPE.`,
      canonicalUrl,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Car',
        name: `${s.brandName} ${s.displayName}`,
        brand: { '@type': 'Brand', name: s.brandName },
        model: s.modelName,
        vehicleModelDate: `${s.yearStart}-${s.yearEnd}`,
        url: canonicalUrl,
        ...(detail.fipeReference
          ? {
              offers: {
                '@type': 'Offer',
                priceCurrency: 'BRL',
                price: detail.fipeReference.fipePriceBrl,
              },
            }
          : {}),
      },
    });
  }
}
