import { Icon } from './Icon';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];

export function Keypad({ onPress }: { onPress: (key: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onPress(key)}
          aria-label={key === 'del' ? 'Delete last digit' : key}
          className="flex h-[54px] items-center justify-center rounded-xl text-[22px] font-semibold transition active:scale-[0.97] active:opacity-70"
          style={{ background: 'var(--surface-2)', color: 'var(--fg)' }}
        >
          {key === 'del' ? <Icon name="backspace" size={22} /> : key}
        </button>
      ))}
    </div>
  );
}
