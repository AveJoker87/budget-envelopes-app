import { EnvelopeCard } from '../components/EnvelopeCard';
import { ProgressBar } from '../components/ProgressBar';
import { useStore } from '../store';
import { formatMoney } from '../utils/format';
import { getPeriod } from '../utils/period';

export function HomeScreen({
  onPickEnvelope,
  onOpenPaywall,
}: {
  onPickEnvelope: (envelopeId: string) => void;
  onOpenPaywall: () => void;
}) {
  const { data, totalLimit, periodSpent, spentFor, isEnvelopeLocked } = useStore();
  const period = getPeriod(data.resetDay);
  const remaining = totalLimit - periodSpent;
  const ratio = totalLimit > 0 ? periodSpent / totalLimit : 0;
  const envelopes = [...data.envelopes].sort((a, b) => a.order - b.order);

  return (
    <div className="px-5 pb-16 pt-6">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
          Total Remaining Budget
        </p>
        <p
          className="tabnum mt-2 text-[38px] font-bold leading-none tracking-tight"
          style={{ color: remaining < 0 ? '#D9544D' : 'var(--fg)' }}
        >
          {formatMoney(remaining, data.currency)}
        </p>
        <div className="mt-4">
          <ProgressBar value={ratio} color={ratio > 1 ? '#D9544D' : 'var(--fg)'} height={7} />
          <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: 'var(--muted)' }}>
            <span>
              {formatMoney(periodSpent, data.currency)} of {formatMoney(totalLimit, data.currency)} spent
            </span>
            <span>{period.label}</span>
          </div>
        </div>
      </header>

      <div className="mt-6 mb-3 flex items-center justify-between">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
          Envelopes
        </h2>
        {!data.isProUser ? (
          <button
            type="button"
            onClick={onOpenPaywall}
            className="text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--muted)' }}
          >
            {envelopes.filter((e) => !isEnvelopeLocked(e)).length}/3 free
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {envelopes.map((envelope) => {
          const locked = isEnvelopeLocked(envelope);
          const spent = spentFor(envelope.id);
          return (
            <EnvelopeCard
              key={envelope.id}
              envelope={envelope}
              spent={spent}
              remaining={envelope.limit - spent}
              currency={data.currency}
              locked={locked}
              onClick={() => (locked ? onOpenPaywall() : onPickEnvelope(envelope.id))}
            />
          );
        })}
      </div>

      {envelopes.length === 0 ? (
        <p className="mt-6 text-center text-xs" style={{ color: 'var(--muted)' }}>
          No envelopes yet. Add one in Settings.
        </p>
      ) : null}
    </div>
  );
}
