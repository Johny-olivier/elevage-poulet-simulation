import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'dateFr',
    standalone: true,
})
export class DateFrPipe implements PipeTransform {
    // Format lisible FR (ex: 2 janvier 2026).
    private readonly formatter = new Intl.DateTimeFormat('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });

    transform(value: string | Date | null | undefined): string {
        if (!value) return '-';

        const date = this.parseDate(value);
        if (!date) return String(value);

        return this.formatter.format(date);
    }

    private parseDate(value: string | Date): Date | null {
        if (value instanceof Date) {
            return Number.isNaN(value.getTime()) ? null : value;
        }

        const trimmed = String(value).trim();
        if (!trimmed) return null;

        const datePrefix = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
        if (datePrefix) {
            const isoDate = `${datePrefix[1]}T00:00:00.000Z`;
            const parsed = new Date(isoDate);
            return Number.isNaN(parsed.getTime()) ? null : parsed;
        }

        const parsed = new Date(trimmed);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
}
    
