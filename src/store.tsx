import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import { FREE_ENVELOPE_LIMIT, detectCurrency, seedEnvelopes, uid } from './data/presets';
import * as db from './db';
import type { AppData, Envelope, Transaction } from './types';
import { roundMoney } from './utils/format';
import { getPeriod, isWithinPeriod } from './utils/period';

export function createDefaultData(): AppData {
  return {
    version: 1,
    onboarded: false,
    currency: detectCurrency(),
    monthlyBudget: 0,
    envelopes: [],
    transactions: [],
    isProUser: false,
    theme: 'light',
    resetDay: 1,
  };
}

export interface ExpenseInput {
  amount: number;
  envelopeId: string;
  note: string;
  date: string;
  /** A new receipt data URL, `null` to remove the receipt, `undefined` to keep it. */
  receiptDataUrl?: string | null;
}

interface StoreValue {
  data: AppData;
  activeEnvelopes: Envelope[];
  isEnvelopeLocked: (envelope: Envelope) => boolean;
  canAddEnvelope: boolean;
  totalLimit: number;
  periodSpent: number;
  spentFor: (envelopeId: string) => number;
  completeOnboarding: (currency: string, budget: number) => void;
  addExpense: (input: ExpenseInput) => Promise<void>;
  updateExpense: (id: string, input: ExpenseInput) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addEnvelope: (input: { name: string; limit: number; color: string; icon?: string }) => void;
  saveEnvelope: (envelope: Envelope) => void;
  deleteEnvelope: (id: string) => Promise<void>;
  moveEnvelope: (id: string, direction: -1 | 1) => void;
  updateSettings: (
    patch: Partial<Pick<AppData, 'currency' | 'theme' | 'resetDay' | 'monthlyBudget'>>,
  ) => void;
  setPro: (value: boolean) => void;
  replaceData: (next: AppData) => void;
  resetAll: () => Promise<void>;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const dataRef = useRef<AppData | null>(null);
  const loadedRef = useRef(false);
  const saveTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    db.loadAppData()
      .then((stored) => {
        if (!alive) return;
        const next = stored ?? createDefaultData();
        dataRef.current = next;
        setData(next);
        loadedRef.current = true;
      })
      .catch(() => {
        if (!alive) return;
        const next = createDefaultData();
        dataRef.current = next;
        setData(next);
        loadedRef.current = true;
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!data || !loadedRef.current) return;
    dataRef.current = data;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      void db.saveAppData(data);
    }, 150);
    return () => window.clearTimeout(saveTimer.current);
  }, [data]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', data?.theme === 'dark');
  }, [data?.theme]);

  const update = useCallback((updater: (current: AppData) => AppData) => {
    setData((current) => {
      if (!current) return current;
      const next = updater(current);
      dataRef.current = next;
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(
    (currency: string, budget: number) => {
      update((current) => ({
        ...current,
        onboarded: true,
        currency,
        monthlyBudget: roundMoney(budget),
        envelopes: seedEnvelopes(budget),
      }));
    },
    [update],
  );

  const addExpense = useCallback(
    async (input: ExpenseInput) => {
      let receiptId: string | undefined;
      if (input.receiptDataUrl) {
        receiptId = uid();
        await db.putReceipt({
          id: receiptId,
          dataUrl: input.receiptDataUrl,
          createdAt: new Date().toISOString(),
        });
      }
      const transaction: Transaction = {
        id: uid(),
        envelopeId: input.envelopeId,
        amount: roundMoney(input.amount),
        note: input.note.trim(),
        date: input.date,
        receiptId,
      };
      update((current) => ({
        ...current,
        transactions: [transaction, ...current.transactions],
      }));
    },
    [update],
  );

  const updateExpense = useCallback(
    async (id: string, input: ExpenseInput) => {
      const existing = dataRef.current?.transactions.find((t) => t.id === id);
      if (!existing) return;
      let receiptId = existing.receiptId;
      if (input.receiptDataUrl) {
        const nextReceiptId = uid();
        await db.putReceipt({
          id: nextReceiptId,
          dataUrl: input.receiptDataUrl,
          createdAt: new Date().toISOString(),
        });
        if (existing.receiptId) void db.deleteReceipt(existing.receiptId);
        receiptId = nextReceiptId;
      } else if (input.receiptDataUrl === null && existing.receiptId) {
        await db.deleteReceipt(existing.receiptId);
        receiptId = undefined;
      }
      update((current) => ({
        ...current,
        transactions: current.transactions.map((transaction) =>
          transaction.id === id
            ? {
                ...transaction,
                envelopeId: input.envelopeId,
                amount: roundMoney(input.amount),
                note: input.note.trim(),
                date: input.date,
                receiptId,
              }
            : transaction,
        ),
      }));
    },
    [update],
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      const existing = dataRef.current?.transactions.find((t) => t.id === id);
      if (existing?.receiptId) await db.deleteReceipt(existing.receiptId);
      update((current) => ({
        ...current,
        transactions: current.transactions.filter((t) => t.id !== id),
      }));
    },
    [update],
  );

  const addEnvelope = useCallback(
    (input: { name: string; limit: number; color: string; icon?: string }) => {
      update((current) => {
        const order = current.envelopes.length;
        return {
          ...current,
          envelopes: [
            ...current.envelopes,
            {
              id: uid(),
              name: input.name.trim() || 'Envelope',
              icon: input.icon ?? 'tag',
              color: input.color,
              limit: roundMoney(input.limit),
              pro: false,
              order,
            },
          ],
        };
      });
    },
    [update],
  );

  const saveEnvelope = useCallback(
    (envelope: Envelope) => {
      update((current) => ({
        ...current,
        envelopes: current.envelopes.map((item) =>
          item.id === envelope.id
            ? {
                ...item,
                name: envelope.name.trim() || item.name,
                color: envelope.color,
                limit: roundMoney(envelope.limit),
              }
            : item,
        ),
      }));
    },
    [update],
  );

  const deleteEnvelope = useCallback(
    async (id: string) => {
      const current = dataRef.current;
      const removed = current?.transactions.filter((t) => t.envelopeId === id) ?? [];
      for (const transaction of removed) {
        if (transaction.receiptId) await db.deleteReceipt(transaction.receiptId);
      }
      update((state) => ({
        ...state,
        envelopes: state.envelopes
          .filter((envelope) => envelope.id !== id)
          .map((envelope, index) => ({ ...envelope, order: index })),
        transactions: state.transactions.filter((t) => t.envelopeId !== id),
      }));
    },
    [update],
  );

  const moveEnvelope = useCallback(
    (id: string, direction: -1 | 1) => {
      update((current) => {
        const ordered = [...current.envelopes].sort((a, b) => a.order - b.order);
        const index = ordered.findIndex((envelope) => envelope.id === id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= ordered.length) return current;
        const swapped = [...ordered];
        const [item] = swapped.splice(index, 1);
        swapped.splice(target, 0, item);
        return {
          ...current,
          envelopes: swapped.map((envelope, position) => ({ ...envelope, order: position })),
        };
      });
    },
    [update],
  );

  const updateSettings = useCallback(
    (patch: Partial<Pick<AppData, 'currency' | 'theme' | 'resetDay' | 'monthlyBudget'>>) => {
      update((current) => ({ ...current, ...patch }));
    },
    [update],
  );

  const setPro = useCallback(
    (value: boolean) => update((current) => ({ ...current, isProUser: value })),
    [update],
  );

  const replaceData = useCallback((next: AppData) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const resetAll = useCallback(async () => {
    await db.clearAllLocalData();
    const next = createDefaultData();
    dataRef.current = next;
    setData(next);
  }, []);

  const value = useMemo<StoreValue | null>(() => {
    if (!data) return null;
    const period = getPeriod(data.resetDay);
    const inPeriod = data.transactions.filter((tx) => isWithinPeriod(tx.date, period));
    const spentFor = (envelopeId: string) =>
      inPeriod
        .filter((tx) => tx.envelopeId === envelopeId)
        .reduce((sum, tx) => sum + tx.amount, 0);
    const isEnvelopeLocked = (envelope: Envelope) => envelope.pro && !data.isProUser;
    const activeEnvelopes = data.envelopes
      .filter((envelope) => !isEnvelopeLocked(envelope))
      .sort((a, b) => a.order - b.order);
    return {
      data,
      activeEnvelopes,
      isEnvelopeLocked,
      canAddEnvelope: data.isProUser || activeEnvelopes.length < FREE_ENVELOPE_LIMIT,
      totalLimit: activeEnvelopes.reduce((sum, envelope) => sum + envelope.limit, 0),
      periodSpent: inPeriod.reduce((sum, tx) => sum + tx.amount, 0),
      spentFor,
      completeOnboarding,
      addExpense,
      updateExpense,
      deleteExpense,
      addEnvelope,
      saveEnvelope,
      deleteEnvelope,
      moveEnvelope,
      updateSettings,
      setPro,
      replaceData,
      resetAll,
    };
  }, [
    data,
    addEnvelope,
    addExpense,
    completeOnboarding,
    deleteEnvelope,
    deleteExpense,
    moveEnvelope,
    replaceData,
    resetAll,
    saveEnvelope,
    setPro,
    updateSettings,
    updateExpense,
  ]);

  if (!value) {
    return (
      <div
        className="flex h-full items-center justify-center text-sm"
        style={{ background: 'var(--bg)', color: 'var(--muted)' }}
      >
        Loading...
      </div>
    );
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error('useStore must be used inside StoreProvider');
  return value;
}
