import { Pipe, PipeTransform } from '@angular/core';
import { formatBrl } from '../../core/utils/formatters.util';

@Pipe({ name: 'brlCurrency', standalone: true })
export class BrlCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    return formatBrl(value);
  }
}
