import { Icon } from './Icon';

const SECTIONS: { title: string; body: string }[] = [
  {
    title: 'Everything stays on your device',
    body: 'This app works completely offline. Your budgets, envelopes, transactions and receipt photos are stored only on your phone using on-device storage (IndexedDB). Nothing is uploaded to a server.',
  },
  {
    title: 'No account, no personal data',
    body: 'There is no sign-up or login. We do not collect your name, email, location, contacts or financial account details, and the app does not send analytics or usage data anywhere.',
  },
  {
    title: 'Receipt photos',
    body: 'Photos you attach are compressed on your device and saved alongside the expense they belong to. They are never transmitted and are deleted when you delete the expense or the app.',
  },
  {
    title: 'Exports and backups',
    body: 'CSV, PDF and JSON backups are created locally and saved only where you choose to save them. You are in control of those files.',
  },
  {
    title: 'Ads and purchases',
    body: 'The free version reserves space for a banner ad. When ads or subscriptions are enabled, the Google AdMob and Google Play Billing SDKs may process device and purchase information under Google\'s privacy policy. This screen will be updated before those features ship.',
  },
  {
    title: 'Your control',
    body: 'Deleting the app removes all locally stored data. You can also export a JSON backup at any time from Settings.',
  },
];

export function PrivacyPolicy({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Privacy policy"
    >
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close privacy policy"
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{ background: 'var(--surface-2)' }}
        >
          <Icon name="arrowLeft" size={19} />
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
          Privacy
        </span>
        <span className="h-10 w-10" />
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-10">
        <div className="mb-5 mt-2 flex items-center gap-3">
          <span
            className="flex h-11 w-11 items-center justify-center rounded-2xl"
            style={{ background: 'var(--surface-2)' }}
          >
            <Icon name="shield" size={21} />
          </span>
          <div>
            <h1 className="text-xl font-bold leading-tight">Privacy Policy</h1>
            <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
              Offline by design
            </p>
          </div>
        </div>
        {SECTIONS.map((section) => (
          <section key={section.title} className="mb-5">
            <h2 className="text-[13px] font-semibold">{section.title}</h2>
            <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--muted)' }}>
              {section.body}
            </p>
          </section>
        ))}
        <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
          Last updated: December 2026
        </p>
      </div>
    </div>
  );
}
