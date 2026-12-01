import { useState } from 'react';
import { CURRENCIES } from '../data/presets';
import { symbolFor } from '../utils/format';
import { Icon } from '../components/Icon';
import { useStore } from '../store';

export function OnboardingScreen() {
  const { data, completeOnboarding } = useStore();
  const [currency, setCurrency] = useState(data.currency);
  const [budgetText, setBudgetText] = useState('');
  const budget = Number.parseFloat(budgetText);
  const valid = Number.isFinite(budget) && budget > 0;

  return (
    <div className="flex h-full flex-col px-6 pb-8 pt-14" style={{ background: 'var(--bg)', color: 'var(--fg)' }}>
      <div
        className="flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{ background: 'linear-gradient(135deg,#A8D5BA,#A3C6E8)' }}
      >
        <Icon name="wallet" size={24} />
      </div>

      <h1 className="mt-5 text-[30px] font-bold leading-tight tracking-tight">
        Budget in envelopes
      </h1>
      <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
        Set your monthly budget once. Log every expense in three seconds. Everything stays on this
        device.
      </p>

      <div className="mt-8">
        <label
          htmlFor="onboarding-currency"
          className="text-[11px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: 'var(--muted)' }}
        >
          Currency
        </label>
        <div
          className="mt-2 flex items-center gap-2 rounded-2xl px-4"
          style={{ background: 'var(--surface-2)' }}
        >
          <span className="tabnum text-[17px] font-semibold">{symbolFor(currency)}</span>
          <select
            id="onboarding-currency"
            value={currency}
            onChange={(event) => setCurrency(event.target.value)}
            className="h-[52px] flex-1 bg-transparent text-[15px] font-medium outline-none"
            style={{ color: 'var(--fg)' }}
          >
            {CURRENCIES.map((option) => (
              <option key={option.code} value={option.code} style={{ color: '#111114' }}>
                {option.code} · {option.name}
              </option>
            ))}
          </select>
        </div>
        <p className="mt-1.5 text-[11px]" style={{ color: 'var(--muted)' }}>
          Detected from your device. You can change it later.
        </p>
      </div>

      <div className="mt-6">
        <label
          htmlFor="onboarding-budget"
          className="text-[11px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: 'var(--muted)' }}
        >
          Total monthly budget
        </label>
        <div className="mt-1 flex items-center gap-1 border-b pb-2" style={{ borderColor: 'var(--border)' }}>
          <span className="tabnum text-[28px] font-bold" style={{ color: 'var(--muted)' }}>
            {symbolFor(currency)}
          </span>
          <input
            id="onboarding-budget"
            value={budgetText}
            onChange={(event) => setBudgetText(event.target.value.replace(/[^0-9.]/g, ''))}
            inputMode="decimal"
            placeholder="0"
            autoFocus
            className="tabnum w-full bg-transparent text-[38px] font-bold leading-none tracking-tight outline-none"
            style={{ color: 'var(--fg)' }}
          />
        </div>
        <p className="mt-2 text-[11px]" style={{ color: 'var(--muted)' }}>
          Split into 3 starter envelopes: Food 40%, Transport 30%, Bills 30%.
        </p>
      </div>

      <div className="mt-auto pt-8">
        <button
          type="button"
          disabled={!valid}
          onClick={() => completeOnboarding(currency, budget)}
          className="flex h-[56px] w-full items-center justify-center rounded-2xl text-[15px] font-semibold transition active:scale-[0.99] disabled:opacity-40"
          style={{ background: 'var(--fg)', color: 'var(--bg)' }}
        >
          Start budgeting
        </button>
        <p className="mt-3 text-center text-[11px]" style={{ color: 'var(--muted)' }}>
          No account. No internet needed.
        </p>
      </div>
    </div>
  );
}
