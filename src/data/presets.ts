export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'PHP', symbol: '\u20B1', name: 'Philippine Peso' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '\u20AC', name: 'Euro' },
  { code: 'GBP', symbol: '\u00A3', name: 'British Pound' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'JPY', symbol: '\u00A5', name: 'Japanese Yen' },
  { code: 'INR', symbol: '\u20B9', name: 'Indian Rupee' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
  { code: 'THB', symbol: '\u0E3F', name: 'Thai Baht' },
  { code: 'VND', symbol: '\u20AB', name: 'Vietnamese Dong' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
  { code: 'KRW', symbol: '\u20A9', name: 'South Korean Won' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
];

const REGION_CURRENCY: Record<string, string> = {
  PH: 'PHP',
  US: 'USD',
  GB: 'GBP',
  AU: 'AUD',
  CA: 'CAD',
  SG: 'SGD',
  JP: 'JPY',
  IN: 'INR',
  ID: 'IDR',
  MY: 'MYR',
  TH: 'THB',
  VN: 'VND',
  AE: 'AED',
  CH: 'CHF',
  NZ: 'NZD',
  HK: 'HKD',
  KR: 'KRW',
  BR: 'BRL',
  MX: 'MXN',
  DE: 'EUR',
  FR: 'EUR',
  ES: 'EUR',
  IT: 'EUR',
  NL: 'EUR',
  PT: 'EUR',
  IE: 'EUR',
  AT: 'EUR',
  BE: 'EUR',
  FI: 'EUR',
  GR: 'EUR',
};

/** Best-effort offline detection from the device locale. No network call. */
export function detectCurrency(): string {
  try {
    const locale = navigator.language || 'en-US';
    const region = locale.split('-')[1]?.toUpperCase();
    if (region && REGION_CURRENCY[region]) return REGION_CURRENCY[region];
  } catch {
    /* ignore */
  }
  return 'USD';
}

export interface EnvelopePreset {
  key: string;
  name: string;
  color: string;
  icon: string;
  pro: boolean;
  /** Share of the monthly budget used when seeding the first envelopes. */
  share: number;
}

export const ENVELOPE_PRESETS: EnvelopePreset[] = [
  { key: 'food', name: 'Food & Groceries', color: '#A8D5BA', icon: 'food', pro: false, share: 0.4 },
  { key: 'transport', name: 'Transport', color: '#A3C6E8', icon: 'transport', pro: false, share: 0.3 },
  { key: 'bills', name: 'Bills & Home', color: '#F3D58D', icon: 'bills', pro: false, share: 0.3 },
  { key: 'leisure', name: 'Leisure & Extra', color: '#F4A999', icon: 'leisure', pro: true, share: 0 },
  { key: 'savings', name: 'Savings', color: '#C5B4E3', icon: 'savings', pro: true, share: 0 },
];

/** Soft, modern pastels available when customizing an envelope. */
export const COLOR_CHOICES = [
  '#A8D5BA',
  '#A3C6E8',
  '#F3D58D',
  '#F4A999',
  '#C5B4E3',
  '#BFE0D0',
  '#D6C7F0',
  '#F7C9A9',
  '#B9DCEB',
  '#E6D7A8',
  '#D8B4C9',
  '#C4D7B2',
];

export const FREE_ENVELOPE_LIMIT = 3;

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function seedEnvelopes(budget: number) {
  return ENVELOPE_PRESETS.map((preset, index) => ({
    id: preset.key,
    name: preset.name,
    icon: preset.icon,
    color: preset.color,
    limit: Math.round(budget * preset.share * 100) / 100,
    pro: preset.pro,
    order: index,
  }));
}
