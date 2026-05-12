import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'ariary',
    standalone: true,
})
export class AriaryPipe implements PipeTransform {
    transform(value: number | null | undefined, fractionDigits = 2): string {
        const amount = Number(value ?? 0);
        if (!Number.isFinite(amount)) {
            return '0 Ar';
        }

        // Format monetaire FR (avec separateur de milliers).
        return `${amount.toLocaleString('fr-FR', {
            minimumFractionDigits: fractionDigits,
            maximumFractionDigits: fractionDigits,
        })} Ar`;
    }
}
