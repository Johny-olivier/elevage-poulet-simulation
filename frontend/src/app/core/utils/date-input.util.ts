// Convertit une date en format compatible <input type="date"> (YYYY-MM-DD).
export function normaliserDateInput(value: string | Date | null | undefined): string {
  if (!value) return '';

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return '';
    return value.toISOString().slice(0, 10);
  }

  const raw = String(value).trim();
  if (!raw) return '';

  // Garde uniquement la partie date si on recoit un ISO ou un timestamp string
  if (raw.includes('T')) return raw.split('T')[0];
  if (raw.includes(' ')) return raw.split(' ')[0];

  return raw;
}
