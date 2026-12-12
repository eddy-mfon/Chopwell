const LAGOS_TZ = 'Africa/Lagos';

export function getLagosDateString(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: LAGOS_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function getLagosHour(date: Date = new Date()): number {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: LAGOS_TZ,
    hour: '2-digit',
    hour12: false,
  }).format(date);
  return parseInt(hourStr, 10) || 9;
}

export function getTimeGreeting(date: Date = new Date()): string {
  const hour = getLagosHour(date);
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  return new Intl.DateTimeFormat('en-NG', {
    timeZone: LAGOS_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(dt);
}

export function shiftLagosDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export function getRecentLagosDates(count: number, endDateStr?: string): string[] {
  const end = endDateStr ?? getLagosDateString();
  const dates: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    dates.push(shiftLagosDate(end, -i));
  }
  return dates;
}

export function isConsecutiveDay(previousDate: string | undefined, nextDate: string): boolean {
  if (!previousDate) return false;
  return shiftLagosDate(previousDate, 1) === nextDate;
}

export function getLagosWeekKey(dateStr: string = getLagosDateString()): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}
