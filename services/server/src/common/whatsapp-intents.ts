export type Intent =
  | { type: 'STATUS'; orderId: string }
  | { type: 'PAYMENT_SUBMIT'; reference: string }
  | { type: 'PAYMENT_STATUS'; reference: string }
  | { type: 'RENEW'; plan: string }
  | { type: 'UNKNOWN' };

export function parseIntent(text: string): Intent {
  const t = text.trim().toLowerCase();
  const parts = t.split(/\s+/);
  if (parts[0] === 'status' && parts[1]) return { type: 'STATUS', orderId: parts[1] };
  if (parts[0] === 'payment' && parts[1] && parts[2] === 'status') return { type: 'PAYMENT_STATUS', reference: parts[1] };
  if (parts[0] === 'payment' && parts[1]) return { type: 'PAYMENT_SUBMIT', reference: parts[1] };
  if ((parts[0] === 'renew' || parts[0] === 'renewal') && parts[1]) return { type: 'RENEW', plan: parts.slice(1).join(' ') };
  return { type: 'UNKNOWN' };
}
