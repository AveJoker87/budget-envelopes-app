import { useState } from 'react';
import { AdBanner } from './components/AdBanner';
import { AddExpenseSheet } from './components/AddExpenseSheet';
import { BottomNav } from './components/BottomNav';
import type { Tab } from './components/BottomNav';
import { TransactionDetail } from './components/TransactionDetail';
import { HistoryScreen } from './screens/HistoryScreen';
import { HomeScreen } from './screens/HomeScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { PaywallScreen } from './screens/PaywallScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StoreProvider, useStore } from './store';
import type { Transaction } from './types';

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const { data } = useStore();
  const [tab, setTab] = useState<Tab>('home');
  const [sheet, setSheet] = useState<{
    editing: Transaction | null;
    presetEnvelopeId?: string;
  } | null>(null);
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [paywall, setPaywall] = useState(false);

  if (!data.onboarded) return <OnboardingScreen />;

  return (
    <div
      className="flex h-[100dvh] flex-col"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
    >
      <main className="flex-1 overflow-y-auto">
        {tab === 'home' ? (
          <HomeScreen
            onPickEnvelope={(envelopeId) => setSheet({ editing: null, presetEnvelopeId: envelopeId })}
            onOpenPaywall={() => setPaywall(true)}
          />
        ) : null}
        {tab === 'history' ? (
          <HistoryScreen
            onOpenTransaction={setDetail}
            onOpenPaywall={() => setPaywall(true)}
          />
        ) : null}
        {tab === 'settings' ? (
          <SettingsScreen onOpenPaywall={() => setPaywall(true)} />
        ) : null}
      </main>

      {!data.isProUser && tab !== 'settings' ? <AdBanner /> : null}

      <BottomNav
        tab={tab}
        onChange={setTab}
        onAdd={() => setSheet({ editing: null })}
      />

      {sheet ? (
        <AddExpenseSheet
          editing={sheet.editing}
          presetEnvelopeId={sheet.presetEnvelopeId}
          onClose={() => setSheet(null)}
          onRequestPro={() => setPaywall(true)}
        />
      ) : null}

      {detail ? (
        <TransactionDetail
          transaction={detail}
          onClose={() => setDetail(null)}
          onEdit={() => {
            setSheet({ editing: detail });
            setDetail(null);
          }}
        />
      ) : null}

      {paywall ? <PaywallScreen onClose={() => setPaywall(false)} /> : null}
    </div>
  );
}
