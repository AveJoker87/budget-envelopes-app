import { Icon } from '../components/Icon';
import { useStore } from '../store';

const BENEFITS = [
  'No ads, anywhere in the app',
  'Unlimited envelopes and custom colors',
  'Monthly CSV and PDF report export',
  'Everything stays offline on your device',
];

export function PaywallScreen({ onClose }: { onClose: () => void }) {
  const { data, setPro } = useStore();

  function subscribeMonthly() {
    // TODO: Connect Google Play Billing (Subscription - SUBS)
    // After the purchase is acknowledged, call setPro(true).
    setPro(true);
  }

  function purchaseLifetime() {
    // TODO: Connect Google Play Billing (One-Time Purchase - INAPP)
    // After the purchase is acknowledged, call setPro(true).
    setPro(true);
  }

  function restorePurchases() {
    // TODO: Connect Google Play Billing Restore Purchases
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
    >
      <div className="flex justify-end px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
        >
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-6 pb-8">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-2xl"
          style={{ background: 'linear-gradient(135deg,#C5B4E3,#A3C6E8)' }}
        >
          <Icon name="sparkle" size={26} />
        </div>
        <h1 id="paywall-title" className="mt-4 text-[30px] font-bold leading-tight tracking-tight">
          Envelope Budget Pro
        </h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
          One small upgrade. No ads, no limits, and your data stays on your phone.
        </p>

        <ul className="mt-6 space-y-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-start gap-3">
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                style={{ background: 'var(--surface-2)' }}
              >
                <Icon name="check" size={12} strokeWidth={2.4} />
              </span>
              <span className="text-[14px] leading-snug">{benefit}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 space-y-2.5">
          <button
            type="button"
            onClick={subscribeMonthly}
            className="flex h-[58px] w-full flex-col items-center justify-center rounded-2xl transition active:scale-[0.99]"
            style={{ background: 'var(--fg)', color: 'var(--bg)' }}
          >
            <span className="text-[15px] font-semibold">Subscribe $1.49/mo</span>
            <span className="text-[10px] opacity-70">Billed monthly · cancel anytime</span>
          </button>
          <button
            type="button"
            onClick={purchaseLifetime}
            className="flex h-[58px] w-full flex-col items-center justify-center rounded-2xl transition active:scale-[0.99]"
            style={{ background: 'var(--surface-2)', color: 'var(--fg)', border: '1px solid var(--border)' }}
          >
            <span className="text-[15px] font-semibold">Lifetime $9.99</span>
            <span className="text-[10px]" style={{ color: 'var(--muted)' }}>
              One-time purchase
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={restorePurchases}
          className="mt-5 self-center text-xs font-medium underline underline-offset-4"
          style={{ color: 'var(--muted)' }}
        >
          Restore Purchases
        </button>

        <p className="mt-6 text-center text-[10px] leading-relaxed" style={{ color: 'var(--muted)' }}>
          Placeholder checkout. Google Play Billing is connected after export.
          {data.isProUser ? ' Pro is currently enabled on this device.' : ''}
        </p>
      </div>
    </div>
  );
}
