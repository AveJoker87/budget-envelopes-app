import { Icon } from './Icon';

export type Tab = 'home' | 'history' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export function BottomNav({
  tab,
  onChange,
  onAdd,
}: {
  tab: Tab;
  onChange: (tab: Tab) => void;
  onAdd: () => void;
}) {
  return (
    <div
      className="relative shrink-0"
      style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}
    >
      <button
        type="button"
        onClick={onAdd}
        aria-label="Add expense"
        className="absolute -top-[38px] left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full transition active:scale-95"
        style={{
          background: 'var(--fg)',
          color: 'var(--bg)',
          boxShadow: '0 8px 22px rgba(17,17,20,0.28)',
        }}
      >
        <Icon name="plus" size={26} strokeWidth={2.2} />
      </button>
      <nav className="grid grid-cols-3" aria-label="Main navigation">
        {TABS.map((item) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className="flex h-[74px] flex-col items-center justify-end gap-1.5 pb-2.5 pt-3 transition"
              style={{ color: active ? 'var(--fg)' : 'var(--muted)' }}
            >
              <Icon name={item.icon} size={21} strokeWidth={active ? 2.1 : 1.7} />
              <span className={`text-[10px] ${active ? 'font-semibold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
      <div style={{ height: 'env(safe-area-inset-bottom)' }} />
    </div>
  );
}
