export function formatCurrency(amount: number | null | undefined): string {
  return '₹' + Math.round(Number(amount ?? 0)).toLocaleString('en-IN');
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

export async function nextPrefixedId(
  prefix: string,
  existingIds: string[]
): Promise<string> {
  let max = 0;
  for (const id of existingIds) {
    const m = id.match(/(\d+)$/);
    if (m?.[1]) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}-${String(max + 1).padStart(4, '0')}`;
}
