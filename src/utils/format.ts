import { CURRENCIES } from '../data/presets';

export function symbolFor(code: string): string {
  return CURRENCIES.find((c) => c.code === code)?.symbol ?? code;
}

export function formatMoney(
  value: number,
  code: string,
  options?: { decimals?: number; showSymbol?: boolean },
): string {
  const decimals =
    options?.decimals ?? (Math.abs(value % 1) > 0.005 ? 2 : 0);
  const number = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
  return options?.showSymbol === false ? number : `${symbolFor(code)}${number}`;
}

export function formatAmountInput(text: string, code: string): string {
  const amount = Number.parseFloat(text);
  if (!Number.isFinite(amount)) return `${symbolFor(code)}0`;
  return formatMoney(amount, code);
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} \u00B7 ${formatTime(iso)}`;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Month header label, e.g. "December 2026". */
export function monthLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}
