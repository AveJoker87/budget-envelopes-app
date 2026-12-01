import { useRef, useState } from 'react';
import { EnvelopeEditor } from '../components/EnvelopeEditor';
import { Icon } from '../components/Icon';
import { PrivacyPolicy } from '../components/PrivacyPolicy';
import { Row, Section, Toggle } from '../components/ui';
import { CURRENCIES, FREE_ENVELOPE_LIMIT } from '../data/presets';
import { clearAllLocalData, getAllReceipts, putReceipt } from '../db';
import { createDefaultData, useStore } from '../store';
import type { AppData, Envelope, ReceiptRecord } from '../types';
import { downloadBlob } from '../utils/export';
import { formatMoney } from '../utils/format';

function MiniButton({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg disabled:opacity-25"
      style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}
    >
      <Icon name={icon} size={14} />
    </button>
  );
}

export function SettingsScreen({ onOpenPaywall }: { onOpenPaywall: () => void }) {
  const {
    data,
    activeEnvelopes,
    canAddEnvelope,
    updateSettings,
    setPro,
    moveEnvelope,
    replaceData,
  } = useStore();
  const [editor, setEditor] = useState<{ envelope: Envelope | null } | null>(null);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const importInput = useRef<HTMLInputElement>(null);

  const envelopes = [...data.envelopes].sort((a, b) => a.order - b.order);

  async function exportBackup() {
    const receipts = await getAllReceipts();
    const payload = {
      format: 'envelope-budget-backup',
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
      receipts,
    };
    downloadBlob(
      `envelope-budget-backup-${new Date().toISOString().slice(0, 10)}.json`,
      new Blob([JSON.stringify(payload)], { type: 'application/json' }),
    );
    setBackupMessage('Backup downloaded.');
  }

  async function importBackup(file: File) {
    try {
      const parsed = JSON.parse(await file.text());
      const raw = (parsed?.data ?? parsed) as Partial<AppData>;
      if (!raw || !Array.isArray(raw.envelopes) || !Array.isArray(raw.transactions)) {
        throw new Error('invalid backup');
      }
      const next: AppData = {
        ...createDefaultData(),
        ...raw,
        onboarded: true,
        envelopes: raw.envelopes,
        transactions: raw.transactions,
      };
      await clearAllLocalData();
      const receipts: ReceiptRecord[] = Array.isArray(parsed?.receipts) ? parsed.receipts : [];
      for (const receipt of receipts) {
        if (receipt?.id && receipt?.dataUrl) await putReceipt(receipt);
      }
      replaceData(next);
      setBackupMessage('Backup restored.');
    } catch {
      setBackupMessage('That file could not be read.');
    }
  }

  return (
    <div className="px-5 pb-10 pt-6">
      <h1 className="text-[26px] font-bold tracking-tight">Settings</h1>

      {!data.isProUser ? (
        <button
          type="button"
          onClick={onOpenPaywall}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl p-4 text-left transition active:scale-[0.99]"
          style={{ background: 'linear-gradient(135deg,#C5B4E3,#A3C6E8)', color: '#16161a' }}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/50">
            <Icon name="sparkle" size={20} />
          </span>
          <span className="flex-1">
            <span className="block text-[14px] font-bold">Upgrade to Pro</span>
            <span className="mt-0.5 block text-[11px] opacity-75">
              No ads · Unlimited envelopes · CSV &amp; PDF export
            </span>
          </span>
          <Icon name="chevronRight" size={16} />
        </button>
      ) : null}

      <div className="mt-6">
        <Section
          title="Manage Envelopes"
          description={`${activeEnvelopes.length} of ${
            data.isProUser ? 'unlimited' : FREE_ENVELOPE_LIMIT
          } envelopes on your plan`}
        >
          {envelopes.map((envelope, index) => (
            <div
              key={envelope.id}
              className="flex items-center gap-2 px-3 py-2.5"
              style={{
                borderBottom: index === envelopes.length - 1 ? 'none' : '1px solid var(--border)',
              }}
            >
              <span
                className="h-8 w-8 shrink-0 rounded-lg"
                style={{ background: envelope.color }}
              />
              <button
                type="button"
                onClick={() => (envelope.pro && !data.isProUser ? onOpenPaywall() : setEditor({ envelope }))}
                className="min-w-0 flex-1 text-left"
              >
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[14px] font-medium">{envelope.name}</span>
                  {envelope.pro && !data.isProUser ? <Icon name="lock" size={11} /> : null}
                </span>
                <span className="block text-[11px]" style={{ color: 'var(--muted)' }}>
                  {formatMoney(envelope.limit, data.currency)} / month
                </span>
              </button>
              <MiniButton
                icon="chevronUp"
                label={`Move ${envelope.name} up`}
                onClick={() => moveEnvelope(envelope.id, -1)}
                disabled={index === 0}
              />
              <MiniButton
                icon="chevronDown"
                label={`Move ${envelope.name} down`}
                onClick={() => moveEnvelope(envelope.id, 1)}
                disabled={index === envelopes.length - 1}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => (canAddEnvelope ? setEditor({ envelope: null }) : onOpenPaywall())}
            className="flex w-full items-center gap-2 px-4 py-3.5 text-left text-[13px] font-semibold"
            style={{ color: canAddEnvelope ? 'var(--fg)' : 'var(--muted)' }}
          >
            <Icon name={canAddEnvelope ? 'plus' : 'lock'} size={15} />
            {canAddEnvelope ? 'Add envelope' : 'Add envelope (Free plan limit reached)'}
          </button>
        </Section>
      </div>

      <Section title="Currency & Preferences">
        <Row>
          <Icon name="wallet" size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">Currency</span>
          <select
            value={data.currency}
            onChange={(event) => updateSettings({ currency: event.target.value })}
            aria-label="Currency"
            className="rounded-lg px-2 py-1 text-[13px] font-medium outline-none"
            style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
          >
            {CURRENCIES.map((option) => (
              <option key={option.code} value={option.code}>
                {option.code} {option.symbol}
              </option>
            ))}
          </select>
        </Row>
        <Row>
          <Icon name={data.theme === 'dark' ? 'moon' : 'sun'} size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">Dark mode</span>
          <Toggle
            checked={data.theme === 'dark'}
            onChange={(value) => updateSettings({ theme: value ? 'dark' : 'light' })}
            label="Dark mode"
          />
        </Row>
        <Row last>
          <Icon name="history" size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">
            Monthly reset day
            <span className="block text-[11px]" style={{ color: 'var(--muted)' }}>
              Budget period starts on this day
            </span>
          </span>
          <input
            type="number"
            min={1}
            max={28}
            value={data.resetDay}
            onChange={(event) => {
              const value = Number.parseInt(event.target.value, 10);
              updateSettings({ resetDay: Number.isFinite(value) ? Math.min(28, Math.max(1, value)) : 1 });
            }}
            aria-label="Monthly reset day"
            className="tabnum w-[58px] rounded-lg px-2 py-1.5 text-center text-[13px] font-semibold outline-none"
            style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
          />
        </Row>
      </Section>

      <Section title="Local Backup" description="Saved as a file on your device. Nothing is uploaded.">
        <Row onClick={() => void exportBackup()}>
          <Icon name="download" size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">Export backup (JSON)</span>
          <Icon name="chevronRight" size={15} />
        </Row>
        <Row last onClick={() => importInput.current?.click()}>
          <Icon name="upload" size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">Import backup</span>
          <Icon name="chevronRight" size={15} />
        </Row>
        <input
          ref={importInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void importBackup(file);
            event.target.value = '';
          }}
        />
      </Section>
      {backupMessage ? (
        <p className="-mt-3 mb-6 px-1 text-[11px]" style={{ color: 'var(--muted)' }}>
          {backupMessage}
        </p>
      ) : null}

      <Section title="Privacy">
        <Row last onClick={() => setPrivacyOpen(true)}>
          <Icon name="shield" size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">Privacy Policy</span>
          <Icon name="chevronRight" size={15} />
        </Row>
      </Section>

      <Section title="Debug">
        <Row last>
          <Icon name="sparkle" size={17} className="shrink-0" />
          <span className="flex-1 text-[14px]">
            Debug: Toggle Pro Mode
            <span className="block text-[11px]" style={{ color: 'var(--muted)' }}>
              isProUser = {String(data.isProUser)}
            </span>
          </span>
          <Toggle
            checked={data.isProUser}
            onChange={setPro}
            label="Toggle Pro mode for testing"
          />
        </Row>
      </Section>

      <p className="px-1 text-[11px]" style={{ color: 'var(--muted)' }}>
        Envelope Budget · v1.0.0 · Offline-first. Your data never leaves this device.
      </p>

      {editor ? <EnvelopeEditor envelope={editor.envelope} onClose={() => setEditor(null)} /> : null}
      {privacyOpen ? <PrivacyPolicy onClose={() => setPrivacyOpen(false)} /> : null}
    </div>
  );
}
