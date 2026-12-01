import { useEffect, useRef, useState } from 'react';
import { getReceipt } from '../db';
import { useStore } from '../store';
import type { Transaction } from '../types';
import { formatAmountInput } from '../utils/format';
import { compressImage } from '../utils/image';
import { Icon } from './Icon';
import { Keypad } from './Keypad';
import { Modal, PrimaryButton } from './ui';

interface Props {
  editing: Transaction | null;
  presetEnvelopeId?: string;
  onClose: () => void;
  onRequestPro: () => void;
}

export function AddExpenseSheet({ editing, presetEnvelopeId, onClose, onRequestPro }: Props) {
  const { data, activeEnvelopes, addExpense, updateExpense } = useStore();
  const allEnvelopes = [...data.envelopes].sort((a, b) => a.order - b.order);
  const lockedEnvelopes = allEnvelopes.filter((e) => e.pro && !data.isProUser);

  const [amountText, setAmountText] = useState(editing ? String(editing.amount) : '');
  const [envelopeId, setEnvelopeId] = useState(
    editing?.envelopeId ?? presetEnvelopeId ?? activeEnvelopes[0]?.id ?? '',
  );
  const [note, setNote] = useState(editing?.note ?? '');
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | null>(null);
  const [receiptRemoved, setReceiptRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    if (editing?.receiptId) {
      getReceipt(editing.receiptId).then((record) => {
        if (alive && record) setReceiptDataUrl(record.dataUrl);
      });
    }
    return () => {
      alive = false;
    };
  }, [editing?.receiptId]);

  const amount = Number.parseFloat(amountText);
  const valid = Number.isFinite(amount) && amount > 0 && envelopeId !== '';

  function pressKey(key: string) {
    setError(null);
    if (key === 'del') {
      setAmountText((current) => current.slice(0, -1));
      return;
    }
    if (key === '.') {
      setAmountText((current) => {
        if (current.includes('.')) return current;
        return current === '' ? '0.' : `${current}.`;
      });
      return;
    }
    setAmountText((current) => {
      if (current.includes('.') && current.split('.')[1]?.length >= 2) return current;
      if (current.replace('.', '').length >= 9) return current;
      if (current === '0') return key;
      return current + key;
    });
  }

  async function handleFile(file: File | undefined) {
    if (!file) return;
    try {
      setBusy(true);
      const dataUrl = await compressImage(file);
      setReceiptDataUrl(dataUrl);
      setReceiptRemoved(false);
    } catch {
      setError('Could not read that photo. Try another one.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!valid) return;
    setBusy(true);
    try {
      const payload = {
        amount,
        envelopeId,
        note,
        date: editing ? editing.date : new Date().toISOString(),
        receiptDataUrl: receiptDataUrl ?? (receiptRemoved ? null : undefined),
      };
      if (editing) await updateExpense(editing.id, payload);
      else await addExpense(payload);
      onClose();
    } catch {
      setError('Could not save that expense.');
      setBusy(false);
    }
  }

  return (
    <Modal onClose={onClose} variant="sheet" labelledBy="expense-title">
      <div className="flex max-h-[92vh] flex-col overflow-y-auto px-5 pb-6 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium"
            style={{ color: 'var(--muted)' }}
          >
            Cancel
          </button>
          <div className="h-1 w-10 rounded-full" style={{ background: 'var(--border)' }} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <h2 id="expense-title" className="sr-only">
          {editing ? 'Edit expense' : 'Add expense'}
        </h2>

        <div className="mb-4 mt-1 text-center">
          <p
            className="tabnum text-[42px] font-bold leading-none tracking-tight"
            style={{ color: valid ? 'var(--fg)' : 'var(--muted)' }}
          >
            {formatAmountInput(amountText, data.currency)}
          </p>
          {error ? (
            <p className="mt-2 text-xs" style={{ color: '#D9544D' }}>
              {error}
            </p>
          ) : null}
        </div>

        <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {activeEnvelopes.map((envelope) => {
            const selected = envelope.id === envelopeId;
            return (
              <button
                key={envelope.id}
                type="button"
                onClick={() => setEnvelopeId(envelope.id)}
                className="flex shrink-0 items-center gap-2 rounded-full py-2 pl-2 pr-3.5 text-[13px] font-medium transition active:scale-[0.98]"
                style={{
                  background: selected ? envelope.color : 'var(--surface-2)',
                  color: selected ? '#1b1b1f' : 'var(--muted)',
                  border: `1.5px solid ${selected ? 'transparent' : 'var(--border)'}`,
                }}
                aria-pressed={selected}
              >
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full"
                  style={{ background: selected ? 'rgba(255,255,255,0.6)' : 'var(--surface)' }}
                >
                  <Icon name={envelope.icon} size={13} />
                </span>
                {envelope.name}
              </button>
            );
          })}
          {lockedEnvelopes.map((envelope) => (
            <button
              key={envelope.id}
              type="button"
              onClick={onRequestPro}
              className="flex shrink-0 items-center gap-2 rounded-full py-2 pl-2 pr-3.5 text-[13px] font-medium"
              style={{
                background: 'var(--surface-2)',
                color: 'var(--muted)',
                border: '1.5px dashed var(--border)',
              }}
            >
              <Icon name="lock" size={12} />
              {envelope.name}
            </button>
          ))}
        </div>

        <Keypad onPress={pressKey} />

        <div className="mt-4 flex items-center gap-2">
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add a note (optional)"
            maxLength={80}
            className="h-[46px] min-w-0 flex-1 rounded-xl px-4 text-[14px] outline-none"
            style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
            aria-label="Note"
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            aria-label="Attach receipt photo"
            className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl transition active:opacity-70"
            style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
          >
            <Icon name="camera" size={20} />
          </button>
        </div>

        {receiptDataUrl ? (
          <div className="mt-3 flex items-center gap-3 rounded-xl p-2" style={{ background: 'var(--surface-2)' }}>
            <img
              src={receiptDataUrl}
              alt="Receipt preview"
              className="h-12 w-12 rounded-lg object-cover"
            />
            <span className="flex-1 text-xs" style={{ color: 'var(--muted)' }}>
              Receipt attached
            </span>
            <button
              type="button"
              onClick={() => {
                setReceiptDataUrl(null);
                setReceiptRemoved(true);
              }}
              aria-label="Remove receipt"
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ background: 'var(--surface)', color: 'var(--muted)' }}
            >
              <Icon name="trash" size={15} />
            </button>
          </div>
        ) : null}

        <div className="mt-5">
          <PrimaryButton onClick={() => void handleSave()} disabled={!valid || busy}>
            {busy ? 'Saving...' : editing ? 'Save Changes' : 'Save Expense'}
          </PrimaryButton>
        </div>
      </div>
    </Modal>
  );
}
