export function ProgressBar({
  value,
  color = '#111114',
  height = 6,
}: {
  value: number;
  color?: string;
  height?: number;
}) {
  const percent = Math.min(100, Math.max(0, value * 100));
  return (
    <div
      className="w-full overflow-hidden rounded-full"
      style={{ height, background: 'var(--border)' }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
    >
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${percent}%`, background: color }}
      />
    </div>
  );
}
