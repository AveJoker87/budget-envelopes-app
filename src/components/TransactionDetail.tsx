import { useEffect, useState } from 'react';
import { getReceipt } from '../db';
import { useStore } from '../store';
import type { Transaction } from '../types';
import { formatDateTime, formatMoney } from '../utils/format';
import { Icon } from './Icon';
import { GhostButton, PrimaryButton } from './ui';

export function TransactionDetail({
  transaction,
  onClose,
  onEdit,
}: {
  transaction: Transaction;
  onClose: () => void;
  onEdit: () => void;
}) {
  const { data, deleteExpense } = useStore();
  const envelope = data.envelopes.find((item) => item.id === transaction.envelopeId);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let alive = true;
    if (transaction.receiptId) {
      getReceipt(transaction.receiptId).then((record) => {
        if (alive && record) setReceipt(record.dataUrl);
      });
    }
    return () => {
      alive = false;
    };
  }, [transaction.receiptId]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Expense details"
    >
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{ background: 'var(--surface-2)' }}
        >
          <Icon name="arrowLeft" size={19} />
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
          Expense
        </span>
        <span className="h-10 w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-6">
        <div className="text-center">
          <p className="tabnum text-[36px] font-bold leading-none tracking-tight">
            {formatMoney(transaction.amount, data.currency)}
          </p>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
            {transaction.note || envelope?.name || 'Expense'}
          </p>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl" style={{ background: 'var(--surface-2)' }}>
          {receipt ? (
            <img src={receipt} alt="Receipt" className="max-h-[52vh] w-full object-contain" />
          ) : (
            <div className="flex h-[180px] flex-col items-center justify-center gap-2" style={{ color: 'var(--muted)' }}>
              <Icon name="receipt" size={28} />
              <span className="text-xs">No receipt attached</span>
            </div>
          )}
        </div>

        <div className="mt-5 space-y-3 rounded-2xl p-4" style={{ border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between text-sm">
            <span style={{ color: 'var(--muted)' }}>Envelope</span>
            <span className="flex items-center gap-2 font-medium">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: envelope?.color ?? 'var(--border)' }} />
              {envelope?.name ?? 'Deleted envelope'}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span style={{ color: 'var(--muted)' }}>Date</span>
            <span className="font-medium">{formatDateTime(transaction.date)}</span>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <PrimaryButton onClick={onEdit}>
            <Icon name="edit" size={17} /> Edit Expense
          </PrimaryButton>
          {confirming ? (
            <div className="flex gap-2">
              <GhostButton
                onClick={() => {
                  void deleteExpense(transaction.id);
                  onClose();
                }}
              >
                Confirm delete
              </GhostButton>
              <GhostButton onClick={() => setConfirming(false)}>Keep</GhostButton>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex h-[48px] w-full items-center justify-center gap-2 text-sm font-medium"
              style={{ color: '#D9544D' }}
            >
              <Icon name="trash" size={16} /> Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

