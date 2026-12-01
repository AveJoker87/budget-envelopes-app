import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function ScreenShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full flex-col" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
      {children}
    </div>
  );
}

export function Section({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="mb-6">
      <div className="mb-2 flex items-end justify-between gap-3 px-1">
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--muted)' }}>
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
              {description}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      <div
        className="overflow-hidden rounded-2xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
      >
        {children}
      </div>
    </section>
  );
}

export function Row({
  children,
  onClick,
  last,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  last?: boolean;
  className?: string;
}) {
  const content = (
    <div className={`flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left ${className}`}>
      {children}
    </div>
  );
  return (
    <div style={{ borderBottom: last ? 'none' : '1px solid var(--border)' }}>
      {onClick ? (
        <button type="button" onClick={onClick} className="w-full active:opacity-70">
          {content}
        </button>
      ) : (
        content
      )}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative h-[30px] w-[52px] shrink-0 rounded-full transition-colors"
      style={{ background: checked ? '#111114' : 'var(--border)' }}
    >
      <span
        className="absolute top-[3px] h-6 w-6 rounded-full bg-white shadow-sm transition-transform"
        style={{ left: 3, transform: checked ? 'translateX(22px)' : 'translateX(0)' }}
      />
    </button>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  className = '',
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-[54px] w-full items-center justify-center gap-2 rounded-2xl text-[15px] font-semibold transition active:scale-[0.99] disabled:opacity-40 ${className}`}
      style={{ background: 'var(--fg)', color: 'var(--bg)' }}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-medium transition active:opacity-70 ${className}`}
      style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
    >
      {children}
    </button>
  );
}

export function LockBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
      style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
    >
      <Icon name="lock" size={11} /> Pro
    </span>
  );
}

export function Modal({
  children,
  onClose,
  labelledBy,
  variant = 'center',
}: {
  children: ReactNode;
  onClose: () => void;
  labelledBy?: string;
  variant?: 'center' | 'sheet';
}) {
  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 animate-fade"
        style={{ background: 'rgba(0,0,0,0.42)' }}
      />
      {variant === 'center' ? (
        <div className="relative m-auto w-[calc(100%-32px)] max-w-md animate-fade rounded-3xl p-5"
          style={{ background: 'var(--surface)', color: 'var(--fg)', boxShadow: '0 24px 60px rgba(0,0,0,0.28)' }}>
          {children}
        </div>
      ) : (
        <div className="relative mt-auto w-full animate-sheet rounded-t-3xl"
          style={{ background: 'var(--surface)', color: 'var(--fg)', maxHeight: '92vh' }}>
          {children}
        </div>
      )}
    </div>
  );
}
