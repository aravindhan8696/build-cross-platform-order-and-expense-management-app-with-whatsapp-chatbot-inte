import { api } from '../../../lib/api';

export default async function OrdersPage() {
  const orders = await api('/orders');
  return (
    <div>
      <h2>Orders</h2>
      <ul>
        {orders.map((o: any) => (
          <li key={o.id}>
            {o.id} - {o.customer?.name || o.customer?.phone} - {o.status}
          </li>
        ))}
      </ul>
    </div>
  );
}
