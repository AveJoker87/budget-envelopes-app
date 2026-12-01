export interface Period {
  start: Date;
  end: Date;
  label: string;
  rangeLabel: string;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function boundary(year: number, month: number, resetDay: number): Date {
  const day = Math.min(Math.max(1, resetDay), daysInMonth(year, month));
  return new Date(year, month, day, 0, 0, 0, 0);
}

function shortDate(date: Date): string {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * Budget period that starts on `resetDay` every month.
 * Clamped to 1-28 so every month has the same reset day.
 */
export function getPeriod(resetDay: number, now: Date = new Date()): Period {
  const day = Math.min(Math.max(1, resetDay || 1), 28);
  let start = boundary(now.getFullYear(), now.getMonth(), day);
  if (now.getTime() < start.getTime()) {
    start = boundary(now.getFullYear(), now.getMonth() - 1, day);
  }
  const nextStart = boundary(start.getFullYear(), start.getMonth() + 1, day);
  const end = new Date(nextStart.getTime() - 1);
  const rangeLabel = `${shortDate(start)} \u2013 ${shortDate(end)}`;
  const label =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()
      ? start.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
      : rangeLabel;
  return { start, end, label, rangeLabel };
}

export function isWithinPeriod(iso: string, period: Period): boolean {
  const time = new Date(iso).getTime();
  return time >= period.start.getTime() && time <= period.end.getTime();
}

export function groupLabelFor(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
  const dayDiff = Math.round((startOfToday - startOfDate) / 86_400_000);
  if (dayDiff === 0) return 'Today';
  if (dayDiff === 1) return 'Yesterday';
  if (date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
    return 'Earlier this month';
  }
  return 'Earlier';
}

export function groupTransactions<T extends { date: string }>(
  items: T[],
  now: Date = new Date(),
): { label: string; items: T[] }[] {
  const order = ['Today', 'Yesterday', 'Earlier this month', 'Earlier'];
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const label = groupLabelFor(item.date, now);
    const bucket = buckets.get(label);
    if (bucket) bucket.push(item);
    else buckets.set(label, [item]);
  }
  return order
    .filter((label) => buckets.has(label))
    .map((label) => ({ label, items: buckets.get(label) ?? [] }));
}
