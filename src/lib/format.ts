/**
 * Price + number formatting helpers.
 *
 * The seed data stores prices inconsistently ("125M PKR" on one record,
 * "Rs. 85,000,000" on the next), so the UI derives every displayed price
 * from `priceRaw` instead and falls back to the stored string only when
 * the raw value is missing.
 */

const CRORE = 10_000_000;
const LAKH = 100_000;

function trim(value: number, digits: number): string {
  return value
    .toFixed(digits)
    .replace(/\.?0+$/, '');
}

/** "PKR 12.5 Cr" — the way prices are actually quoted in Pakistan. */
export function formatPKR(priceRaw?: number | null, fallback?: string): string {
  if (!priceRaw || !Number.isFinite(priceRaw) || priceRaw <= 0) {
    return fallback || '—';
  }
  if (priceRaw >= CRORE) {
    return `PKR ${trim(priceRaw / CRORE, 2)} Cr`;
  }
  if (priceRaw >= LAKH) {
    return `PKR ${trim(priceRaw / LAKH, 1)} Lac`;
  }
  return `PKR ${priceRaw.toLocaleString('en-PK')}`;
}

/** Short form for dense spots like map pins and table cells: "12.5 Cr". */
export function formatPKRShort(priceRaw?: number | null, fallback?: string): string {
  const full = formatPKR(priceRaw, fallback);
  return full.startsWith('PKR ') ? full.slice(4) : full;
}

/** "PKR 27,778 / sqft" — a comparison buyers actually use. */
export function formatPricePerSqft(priceRaw?: number | null, sqft?: number | null): string | null {
  if (!priceRaw || !sqft || sqft <= 0) return null;
  const perSqft = Math.round(priceRaw / sqft);
  return `PKR ${perSqft.toLocaleString('en-PK')}/sqft`;
}

/** 4500 -> "4,500" */
export function formatNumber(value?: number | null): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '0';
  return value.toLocaleString('en-PK');
}

/** "Ahmed Raza" -> "AR" */
export function initialsOf(name?: string | null): string {
  if (!name) return '??';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

/**
 * Monthly instalment for a simple amortising loan — used by the
 * affordability estimator on the property page.
 */
export function monthlyInstalment(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0 || years <= 0) return 0;
  const monthlyRate = annualRatePct / 100 / 12;
  const payments = years * 12;
  if (monthlyRate === 0) return principal / payments;
  const factor = Math.pow(1 + monthlyRate, payments);
  return (principal * monthlyRate * factor) / (factor - 1);
}
