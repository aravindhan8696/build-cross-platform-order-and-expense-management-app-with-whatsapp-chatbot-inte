import Link from 'next/link';

export default function Home() {
  return (
    <div>
      <ul>
        <li><Link href="/(dashboard)/orders">Orders</Link></li>
        <li><Link href="/(dashboard)/payments">Payments</Link></li>
        <li><Link href="/(dashboard)/renewals">Renewals</Link></li>
        <li><Link href="/(dashboard)/expenses">Expenses</Link></li>
        <li><Link href="/(dashboard)/reports">Reports</Link></li>
      </ul>
    </div>
  );
}
