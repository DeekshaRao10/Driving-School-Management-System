import { format, parseISO, differenceInCalendarDays, addDays } from 'date-fns';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(paise) {
  const amount = (Number(paise) || 0) / 100;
  return inrFormatter.format(amount);
}

export function formatRupees(rupees) {
  return inrFormatter.format(Number(rupees) || 0);
}

export function toPaise(rupees) {
  return Math.round((Number(rupees) || 0) * 100);
}

export function toRupees(paise) {
  return (Number(paise) || 0) / 100;
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  try {
    const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    if (Number.isNaN(d.getTime())) return String(dateInput);
    return format(d, 'dd MMM yyyy');
  } catch {
    return String(dateInput);
  }
}

export function formatTime(hhmm) {
  if (!hhmm) return '—';
  const [hStr, mStr = '00'] = String(hhmm).split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr.padStart(2, '0')} ${period}`;
}

export function formatDateTime(isoStr) {
  if (!isoStr) return '—';
  try {
    const d = parseISO(isoStr);
    if (Number.isNaN(d.getTime())) return String(isoStr);
    return format(d, 'dd MMM yyyy, h:mm a');
  } catch {
    return String(isoStr);
  }
}

export function todayISO() {
  const now = new Date();
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const y = ist.getFullYear();
  const m = String(ist.getMonth() + 1).padStart(2, '0');
  const d = String(ist.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(isoDate, days) {
  const base = parseISO(isoDate);
  return format(addDays(base, days), 'yyyy-MM-dd');
}

export function daysBetweenISO(laterIso, earlierIso) {
  if (!laterIso || !earlierIso) return null;
  return differenceInCalendarDays(parseISO(laterIso), parseISO(earlierIso));
}

export function titleCase(str) {
  if (!str) return '';
  return String(str)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
