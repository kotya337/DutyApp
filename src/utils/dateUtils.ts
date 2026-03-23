export function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function endOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(d: Date): boolean {
  return isSameDay(d, new Date());
}

export function isOverdue(deadline: Date): boolean {
  return new Date() > endOfDay(deadline) && !isToday(deadline);
}

export function isPastDeadline(deadline: Date): boolean {
  return new Date() > deadline;
}

export function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function getDaysBetween(a: Date, b: Date): number {
  const start = startOfDay(a);
  const end = startOfDay(b);
  return Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
}
