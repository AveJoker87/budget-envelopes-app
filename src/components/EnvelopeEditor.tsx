import { useState } from 'react';
import { COLOR_CHOICES } from '../data/presets';
import { useStore } from '../store';
import type { Envelope } from '../types';
import { symbolFor } from '../utils/format';
import { Icon } from './Icon';
import { GhostButton, Modal, PrimaryButton } from './ui';

export function EnvelopeEditor({
  envelope,
  onClose,
}: {
  envelope: Envelope | null;
  onClose: () => void;
}) {
  const { data, addEnvelope, saveEnvelope, deleteEnvelope } = useStore();
  const [name, setName] = useState(envelope?.name ?? '');
  const [limitText, setLimitText] = useState(envelope ? String(envelope.limit) : '');
  const [color, setColor] = useState(envelope?.color ?? COLOR_CHOICES[0]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const limit = Number.parseFloat(limitText);
  const valid = name.trim().length > 0 && Number.isFinite(limit) && limit >= 0;

  function handleSave() {
    if (!valid) return;
    if (envelope) {
      saveEnvelope({ ...envelope, name, limit, color });
    } else {
      addEnvelope({ name, limit, color });
    }
    onClose();
  }

  return (
    <Modal onClose={onClose} labelledBy="envelope-editor-title">
      <h2 id="envelope-editor-title" className="text-lg font-bold">
        {envelope ? 'Edit envelope' : 'New envelope'}
      </h2>
      <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
        Set a monthly limit and a color you will recognize at a glance.
      </p>

      <label className="mt-4 block text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
        Name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Pets"
          maxLength={28}
          className="mt-1.5 h-[48px] w-full rounded-xl px-4 text-[15px] font-medium normal-case tracking-normal outline-none"
          style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
        />
      </label>

      <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
        Monthly limit ({symbolFor(data.currency)})
        <input
          value={limitText}
          onChange={(event) => setLimitText(event.target.value.replace(/[^0-9.]/g, ''))}
          inputMode="decimal"
          placeholder="0"
          className="tabnum mt-1.5 h-[48px] w-full rounded-xl px-4 text-[17px] font-semibold normal-case tracking-normal outline-none"
          style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
        />
      </label>

      <div className="mt-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--muted)' }}>
          Color
        </p>
        <div className="mt-2 grid grid-cols-6 gap-2">
          {COLOR_CHOICES.map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => setColor(choice)}
              aria-label={`Use color ${choice}`}
              aria-pressed={color === choice}
              className="flex h-9 w-full items-center justify-center rounded-lg"
              style={{
                background: choice,
                outline: color === choice ? '2px solid var(--fg)' : 'none',
                outlineOffset: 2,
              }}
            />
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <PrimaryButton onClick={handleSave} disabled={!valid}>
          {envelope ? 'Save changes' : 'Create envelope'}
        </PrimaryButton>
        <GhostButton onClick={onClose}>Cancel</GhostButton>
        {envelope ? (
          confirmDelete ? (
            <GhostButton
              onClick={() => {
                void deleteEnvelope(envelope.id);
                onClose();
              }}
            >
              Delete envelope and its expenses
            </GhostButton>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex h-10 w-full items-center justify-center gap-2 text-xs font-medium"
              style={{ color: '#D9544D' }}
            >
              <Icon name="trash" size={14} /> Delete envelope
            </button>
          )
        ) : null}
      </div>
    </Modal>
  );
}
