'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { formatPKR, formatDate } from '@/lib/format';
import type { Order, Product } from '@/lib/types';
import { AlertTriangle, Box, CheckCircle2, Clock, DollarSign, ShoppingCart, Users } from 'lucide-react';
import { StatusBadge } from '@/components/admin/status-badge';

interface Stats {
  revenue: number;
  totalOrders: number;
  pending: number;
  completed: number;
  customers: number;
  products: number;
  lowStock: Product[];
}

export default function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [ordersRes, productsRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*').order('stock'),
    ]);
    const orders = (ordersRes.data as Order[]) ?? [];
    const products = (productsRes.data as Product[]) ?? [];
    const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
    const phones = new Set(orders.map((o) => o.customer_phone));
    setStats({
      revenue: nonCancelled.reduce((s, o) => s + Number(o.total_amount), 0),
      totalOrders: orders.length,
      pending: orders.filter((o) => ['pending', 'confirmed', 'processing'].includes(o.status)).length,
      completed: orders.filter((o) => o.status === 'delivered').length,
      customers: phones.size,
      products: products.length,
      lowStock: products.filter((p) => p.stock <= 5),
    });
    setRecentOrders(orders.slice(0, 8));
  }

  if (!stats) return <p className="text-sm text-muted-foreground">Loading dashboard...</p>;

  const cards = [
    { label: 'Total Revenue', value: formatPKR(stats.revenue), icon: DollarSign },
    { label: 'Total Orders', value: String(stats.totalOrders), icon: ShoppingCart },
    { label: 'Pending Orders', value: String(stats.pending), icon: Clock },
    { label: 'Delivered Orders', value: String(stats.completed), icon: CheckCircle2 },
    { label: 'Customers', value: String(stats.customers), icon: Users },
    { label: 'Products', value: String(stats.products), icon: Box },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Dashboard Overview</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{c.label}</p>
              <c.icon className="h-4 w-4 text-gold" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      {stats.lowStock.length > 0 && (
        <div className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4" /> Low Stock Alert ({stats.lowStock.length})
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {stats.lowStock.map((p) => (
              <Link key={p.id} href="/admin/products" className="rounded-full bg-white px-3 py-1 text-xs font-medium text-amber-900 border border-amber-300">
                {p.name} — {p.stock} left
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-lg border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs font-semibold text-gold hover:underline">View All →</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 font-medium">Order</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Total</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 font-semibold">{o.order_number}</td>
                    <td className="py-2.5">{o.customer_name}</td>
                    <td className="py-2.5">{formatPKR(o.total_amount)}</td>
                    <td className="py-2.5"><StatusBadge status={o.status} /></td>
                    <td className="py-2.5 text-muted-foreground">{formatDate(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
