import { api } from '../../../lib/api';

export default async function PaymentsPage() {
  const list = await api('/payments');
  return (
    <div>
      <h2>Payments</h2>
      <pre>{JSON.stringify(list, null, 2)}</pre>
    </div>
  );
}
