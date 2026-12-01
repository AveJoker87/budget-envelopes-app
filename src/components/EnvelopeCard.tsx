import type { Envelope } from '../types';
import { formatMoney } from '../utils/format';
import { Icon } from './Icon';
import { LockBadge } from './ui';

export function EnvelopeCard({
  envelope,
  remaining,
  spent,
  currency,
  locked,
  onClick,
}: {
  envelope: Envelope;
  remaining: number;
  spent: number;
  currency: string;
  locked?: boolean;
  onClick: () => void;
}) {
  if (locked) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-[142px] flex-col justify-between rounded-2xl p-4 text-left transition active:scale-[0.99]"
        style={{
          background: 'var(--surface)',
          border: '1px dashed var(--border)',
        }}
        aria-label={`${envelope.name} is locked. Unlock with Pro.`}
      >
        <div className="flex items-start justify-between">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full"
            style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
          >
            <Icon name="lock" size={16} />
          </span>
          <LockBadge />
        </div>
        <div>
          <p className="text-[13px] font-semibold" style={{ color: 'var(--muted)' }}>
            {envelope.name}
          </p>
          <p className="mt-1 text-[11px]" style={{ color: 'var(--muted)' }}>
            Unlock with Pro
          </p>
        </div>
      </button>
    );
  }

  const ratio = envelope.limit > 0 ? spent / envelope.limit : spent > 0 ? 1 : 0;
  const percent = Math.min(100, Math.max(0, ratio * 100));
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[142px] flex-col justify-between rounded-2xl p-4 text-left transition active:scale-[0.99]"
      style={{ background: envelope.color, color: '#1b1b1f' }}
      aria-label={`${envelope.name}, ${formatMoney(remaining, currency)} remaining`}
    >
      <div className="flex items-start justify-between">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{ background: 'rgba(255,255,255,0.55)' }}
        >
          <Icon name={envelope.icon} size={17} />
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] opacity-60">
          {formatMoney(envelope.limit, currency, { decimals: 0 })}
        </span>
      </div>
      <div>
        <p className="text-[11px] font-medium leading-tight opacity-75">{envelope.name}</p>
        <p className="tabnum mt-1 text-[21px] font-bold leading-none tracking-tight">
          {formatMoney(remaining, currency)}
        </p>
        <div className="mt-3">
          <div
            className="h-[5px] w-full overflow-hidden rounded-full"
            style={{ background: 'rgba(255,255,255,0.6)' }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{ width: `${percent}%`, background: 'rgba(27,27,31,0.55)' }}
            />
          </div>
        </div>
      </div>
    </button>
  );
}
