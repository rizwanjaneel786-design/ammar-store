'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPKR, formatDate } from '@/lib/format';
import type { Order } from '@/lib/types';
import { StatusBadge } from '@/components/admin/status-badge';
import { Search, Printer, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    load();
    const channel = supabase
      .channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function load() {
    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    setOrders((data as Order[]) ?? []);
  }

  async function updateStatus(id: string, status: string) {
    await supabase.from('orders').update({ status }).eq('id', id);
    load();
  }

  async function updatePayment(id: string, payment_status: string) {
    await supabase.from('orders').update({ payment_status }).eq('id', id);
    load();
  }

  function printInvoice(order: Order) {
    const win = window.open('', '_blank', 'width=800,height=600');
    if (!win) return;
    const items = (order.order_items ?? [])
      .map((i) => `<tr><td>${i.product_name}${i.variant_name ? ` (${i.variant_name})` : ''}</td><td style="text-align:center">${i.quantity}</td><td style="text-align:right">Rs. ${i.unit_price}</td><td style="text-align:right">Rs. ${i.unit_price * i.quantity}</td></tr>`)
      .join('');
    win.document.write(`
      <html><head><title>Invoice ${order.order_number}</title>
      <style>body{font-family:sans-serif;padding:32px;color:#222}table{width:100%;border-collapse:collapse;margin-top:16px}
      td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}h1{font-size:22px}th{text-align:left;background:#f8f6f1}</style></head><body>
      <h1>AMMAR STORE — Invoice</h1>
      <p><strong>Order:</strong> ${order.order_number}<br/>
      <strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}<br/>
      <strong>Customer:</strong> ${order.customer_name} · ${order.customer_phone}<br/>
      <strong>Address:</strong> ${order.address}, ${order.city}${order.postal_code ? ` ${order.postal_code}` : ''}<br/>
      <strong>Payment:</strong> ${order.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'} (${order.payment_status})</p>
      <table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Unit</th><th style="text-align:right">Amount</th></tr></thead>
      <tbody>${items}</tbody>
      <tfoot>
        <tr><td colspan="3" style="text-align:right"><strong>Subtotal</strong></td><td style="text-align:right">Rs. ${order.subtotal}</td></tr>
        ${order.discount_amount > 0 ? `<tr><td colspan="3" style="text-align:right">Discount</td><td style="text-align:right">-Rs. ${order.discount_amount}</td></tr>` : ''}
        <tr><td colspan="3" style="text-align:right">Delivery</td><td style="text-align:right">Rs. ${order.delivery_fee}</td></tr>
        <tr><td colspan="3" style="text-align:right"><strong>Total</strong></td><td style="text-align:right"><strong>Rs. ${order.total_amount}</strong></td></tr>
      </tfoot></table>
      <p style="margin-top:32px;font-size:12px;color:#777">Thank you for shopping with Ammar Store.</p>
      </body></html>`);
    win.document.close();
    win.print();
  }

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_phone.includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Orders</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order #, name or phone" className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 space-y-3">
        {filtered.length === 0 && <p className="text-sm text-muted-foreground">No orders found.</p>}
        {filtered.map((o) => (
          <div key={o.id} className="rounded-lg border bg-white">
            <div className="flex flex-wrap items-center gap-3 p-4">
              <button onClick={() => setExpanded(expanded === o.id ? null : o.id)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${expanded === o.id ? 'rotate-180' : ''}`} />
                <div className="min-w-0">
                  <p className="font-semibold">{o.order_number}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {o.customer_name} · {o.city} · {formatDate(o.created_at)}
                  </p>
                </div>
              </button>
              <span className="font-bold">{formatPKR(o.total_amount)}</span>
              <StatusBadge status={o.status} />
              <button onClick={() => printInvoice(o)} aria-label={`Print invoice for ${o.order_number}`} className="rounded border p-2 hover:bg-muted">
                <Printer className="h-4 w-4" />
              </button>
            </div>

            {expanded === o.id && (
              <div className="border-t p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="text-sm">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Customer</h3>
                    <p className="mt-2">{o.customer_name}</p>
                    <p>{o.customer_phone}</p>
                    {o.customer_email && <p className="text-muted-foreground">{o.customer_email}</p>}
                    <p className="mt-1 text-muted-foreground">{o.address}, {o.city} {o.postal_code}</p>
                    {o.notes && <p className="mt-1 rounded bg-ivory p-2 text-xs">"{o.notes}"</p>}
                  </div>
                  <div className="text-sm">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Management</h3>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-muted-foreground">Order Status</label>
                        <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                          <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                          <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Payment Status</label>
                        <Select value={o.payment_status} onValueChange={(v) => updatePayment(o.id, v)}>
                          <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="unpaid">unpaid</SelectItem>
                            <SelectItem value="paid">paid</SelectItem>
                            <SelectItem value="refunded">refunded</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Payment method: {o.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}
                      {o.coupon_code ? ` · Coupon: ${o.coupon_code}` : ''}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t pt-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Items</h3>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {(o.order_items ?? []).map((i) => (
                      <li key={i.id} className="flex justify-between">
                        <span>{i.product_name}{i.variant_name ? ` (${i.variant_name})` : ''} × {i.quantity}</span>
                        <span className="font-medium">{formatPKR(i.unit_price * i.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-end gap-6 border-t pt-2 text-sm">
                    <span className="text-muted-foreground">Delivery: {formatPKR(o.delivery_fee)}</span>
                    {o.discount_amount > 0 && <span className="text-green-700">Discount: -{formatPKR(o.discount_amount)}</span>}
                    <span className="font-bold">Total: {formatPKR(o.total_amount)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
