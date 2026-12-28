'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPKR, formatDate } from '@/lib/format';
import type { Order } from '@/lib/types';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<{ phone: string; name: string; city: string; orders: Order[] }[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [registered, setRegistered] = useState<{ id: string; email: string; created_at: string }[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    const allOrders = (orders as Order[]) ?? [];
    const byPhone = new Map<string, { phone: string; name: string; city: string; orders: Order[] }>();
    for (const o of allOrders) {
      const key = o.customer_phone;
      if (!byPhone.has(key)) byPhone.set(key, { phone: key, name: o.customer_name, city: o.city, orders: [] });
      byPhone.get(key)!.orders.push(o);
    }
    setCustomers(Array.from(byPhone.values()).sort((a, b) => b.orders.length - a.orders.length));

    // Registered accounts (from order user_ids where available)
    const { data: users } = await supabase.from('orders').select('user_id').not('user_id', 'is', null);
    const uniqueUsers = Array.from(new Set(((users as { user_id: string }[]) ?? []).map((u) => u.user_id)));
    setRegistered([]); // full profile management needs admin API; show order-based view
    void uniqueUsers;
  }

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  );

  const selectedCustomer = customers.find((c) => c.phone === selected);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Customers</h1>
      <div className="relative mt-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, phone or city" className="pl-9" />
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b bg-ivory text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="p-3 font-medium">Customer</th>
              <th className="p-3 font-medium">Phone</th>
              <th className="p-3 font-medium">City</th>
              <th className="p-3 font-medium">Orders</th>
              <th className="p-3 font-medium">Lifetime Value</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((c) => {
              const ltv = c.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total_amount), 0);
              return (
                <tr
                  key={c.phone}
                  onClick={() => setSelected(c.phone === selected ? null : c.phone)}
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${selected === c.phone ? 'bg-gold-pale/50' : ''}`}
                >
                  <td className="p-3 font-medium">{c.name}</td>
                  <td className="p-3">{c.phone}</td>
                  <td className="p-3">{c.city}</td>
                  <td className="p-3">{c.orders.length}</td>
                  <td className="p-3 font-semibold">{formatPKR(ltv)}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-sm text-muted-foreground">No customers yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {selectedCustomer && (
        <div className="mt-6 rounded-lg border bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Order History — {selectedCustomer.name}
          </h2>
          <div className="mt-4 space-y-2">
            {selectedCustomer.orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                <div>
                  <p className="font-semibold">{o.order_number}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.created_at)} · {o.city}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">{o.status}</span>
                  <span className="font-bold">{formatPKR(o.total_amount)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
