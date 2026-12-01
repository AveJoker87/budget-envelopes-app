export type ThemeMode = 'light' | 'dark';

export interface Envelope {
  id: string;
  name: string;
  icon: string;
  color: string;
  /** Monthly limit for this envelope. */
  limit: number;
  /** Preset that requires the Pro unlock. */
  pro: boolean;
  order: number;
}

export interface Transaction {
  id: string;
  envelopeId: string;
  amount: number;
  note: string;
  /** ISO timestamp. */
  date: string;
  receiptId?: string;
}

export interface AppData {
  version: number;
  onboarded: boolean;
  /** ISO 4217 code, e.g. PHP. */
  currency: string;
  monthlyBudget: number;
  envelopes: Envelope[];
  transactions: Transaction[];
  isProUser: boolean;
  theme: ThemeMode;
  /** Day of the month the budget resets (1-28). */
  resetDay: number;
}

export interface ReceiptRecord {
  id: string;
  dataUrl: string;
  createdAt: string;
}
