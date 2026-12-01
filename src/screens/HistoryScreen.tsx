import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal, GhostButton } from '../components/ui';
import { useStore } from '../store';
import type { Transaction } from '../types';
import {
  buildCsv,
  buildMonthlyPdfLines,
  buildPdf,
  downloadBlob,
} from '../utils/export';
import { formatMoney, formatTime } from '../utils/format';
import { getPeriod, groupTransactions, isWithinPeriod } from '../utils/period';

export function HistoryScreen({
  onOpenTransaction,
  onOpenPaywall,
}: {
  onOpenTransaction: (transaction: Transaction) => void;
  onOpenPaywall: () => void;
}) {
  const { data } = useStore();
  const [exportOpen, setExportOpen] = useState(false);
  const period = getPeriod(data.resetDay);

  const sorted = useMemo(
    () => [...data.transactions].sort((a, b) => b.date.localeCompare(a.date)),
    [data.transactions],
  );
  const groups = useMemo(() => groupTransactions(sorted), [sorted]);
  const nameFor = (id: string) => data.envelopes.find((e) => e.id === id)?.name ?? 'Envelope';
  const colorFor = (id: string) => data.envelopes.find((e) => e.id === id)?.color ?? '#BDC3C7';

  function exportMonthly(kind: 'csv' | 'pdf') {
    const monthly = data.transactions.filter((tx) => isWithinPeriod(tx.date, period));
    const stamp = `${period.start.getFullYear()}-${String(period.start.getMonth() + 1).padStart(2, '0')}`;
    if (kind === 'csv') {
      const csv = buildCsv(data, monthly);
      downloadBlob(`budget-${stamp}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    } else {
      const pdf = buildPdf(buildMonthlyPdfLines(data, monthly, period.label));
      downloadBlob(`budget-${stamp}.pdf`, pdf);
    }
    setExportOpen(false);
  }

  return (
    <div className="pb-16">
      <header className="flex items-center justify-between px-5 pb-2 pt-6">
        <h1 className="text-[26px] font-bold tracking-tight">History</h1>
        <button
          type="button"
          onClick={() => (data.isProUser ? setExportOpen(true) : onOpenPaywall())}
          className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold"
          style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
          aria-label={data.isProUser ? 'Export monthly report' : 'Export is a Pro feature'}
        >
          <Icon name={data.isProUser ? 'download' : 'lock'} size={13} />
          Export
        </button>
      </header>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-6 py-20 text-center">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
          >
            <Icon name="receipt" size={24} />
          </span>
          <p className="text-sm font-medium">No expenses yet</p>
          <p className="max-w-[240px] text-xs" style={{ color: 'var(--muted)' }}>
            Tap the + button to log your first expense. It takes about three seconds.
          </p>
        </div>
      ) : (
        <div className="mt-2">
          {groups.map((group) => (
            <section key={group.label} className="mb-4">
              <h2
                className="px-5 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--muted)' }}
              >
                {group.label}
              </h2>
              <div className="mx-4 overflow-hidden rounded-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                {group.items.map((transaction, index) => {
                  const envelopeName = nameFor(transaction.envelopeId);
                  return (
                    <button
                      key={transaction.id}
                      type="button"
                      onClick={() => onOpenTransaction(transaction)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left active:opacity-70"
                      style={{
                        borderBottom:
                          index === group.items.length - 1 ? 'none' : '1px solid var(--border)',
                      }}
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ background: colorFor(transaction.envelopeId) }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium">
                          {transaction.note || envelopeName}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[11px]" style={{ color: 'var(--muted)' }}>
                          {transaction.note ? `${envelopeName} · ` : ''}
                          {formatTime(transaction.date)}
                        </span>
                      </span>
                      {transaction.receiptId ? (
                        <Icon name="receipt" size={14} className="shrink-0" />
                      ) : null}
                      <span className="tabnum shrink-0 text-[15px] font-semibold">
                        {formatMoney(transaction.amount, data.currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {exportOpen ? (
        <Modal onClose={() => setExportOpen(false)} labelledBy="export-title">
          <h2 id="export-title" className="text-lg font-bold">
            Export {period.label}
          </h2>
          <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
            {formatMoney(
              data.transactions
                .filter((tx) => isWithinPeriod(tx.date, period))
                .reduce((sum, tx) => sum + tx.amount, 0),
              data.currency,
            )}{' '}
            spent in {data.transactions.filter((tx) => isWithinPeriod(tx.date, period)).length}{' '}
            transactions.
          </p>
          <div className="mt-4 space-y-2">
            <GhostButton onClick={() => exportMonthly('csv')}>
              <Icon name="download" size={16} /> Download CSV
            </GhostButton>
            <GhostButton onClick={() => exportMonthly('pdf')}>
              <Icon name="download" size={16} /> Download PDF
            </GhostButton>
          </div>
          <button
            type="button"
            onClick={() => setExportOpen(false)}
            className="mt-4 w-full text-center text-xs font-medium"
            style={{ color: 'var(--muted)' }}
          >
            Cancel
          </button>
        </Modal>
      ) : null}
    </div>
  );
}
