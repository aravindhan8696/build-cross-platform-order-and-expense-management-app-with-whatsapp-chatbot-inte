import * as moment from 'moment-timezone';

export function nowInTz(tz?: string) {
  return tz ? moment.tz(tz).toDate() : new Date();
}

export function toIso(d?: Date | string | null) {
  if (!d) return '';
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString();
}
