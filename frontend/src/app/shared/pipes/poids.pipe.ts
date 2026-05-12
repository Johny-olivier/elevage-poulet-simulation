import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'poids',
  standalone: true,
})
export class PoidsPipe implements PipeTransform {
  transform(value: number | null | undefined, fractionDigits = 6): string {
    if (value === null || value === undefined) return '-';

    const amount = Number(value);
    if (!Number.isFinite(amount)) return '-';

    const formatter = new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: fractionDigits,
    });

    // Conversion automatique en kg pour plus de lisibilite.
    if (Math.abs(amount) >= 1000) {
      return `${formatter.format(amount / 1000)} kg`;
    }

    return `${formatter.format(amount)} g`;
  }
}
