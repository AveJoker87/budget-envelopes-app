/**
 * AdMob banner slot.
 *
 * Placeholder only - no ad SDK is bundled. When AdMob is added in the
 * Capacitor project, mount the native banner view over this 50px container.
 * Hidden completely when the user is on Pro.
 */
export function AdBanner() {
  return (
    <div className="shrink-0 px-4 pb-11 pt-1" data-ad-slot="home-banner">
      <div
        className="flex h-[50px] w-full items-center justify-center rounded-xl border border-dashed"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-2)', color: 'var(--muted)' }}
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.16em]">
          AdMob Banner Placeholder
        </span>
      </div>
    </div>
  );
}
