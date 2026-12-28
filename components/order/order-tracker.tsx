'use client';

import { useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPKR, formatDate } from '@/lib/format';
import Image from 'next/image';

interface GuestOrder {
  order_number: string;
  status: string;
  payment_method: string;
  payment_status: string;
  customer_name: string;
  city: string;
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  total_amount: number;
  created_at: string;
  items: { product_name: string; product_image: string | null; variant_name: string | null; unit_price: number; quantity: number }[];
}

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export function OrderTracker({ orderNumber }: { orderNumber?: string }) {
  const [num, setNum] = useState(orderNumber || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<GuestOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function lookup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setOrder(null);
    setLoading(true);
    const { data, error: rpcError } = await supabase.rpc('get_guest_order', {
      p_order_number: num.trim().toUpperCase(),
      p_phone: phone.trim(),
    });
    setLoading(false);
    if (rpcError || !data) {
      setError('No order found with this reference and phone number. Please double-check both.');
      return;
    }
    setOrder(data as unknown as GuestOrder);
  }

  if (orderNumber) {
    // On confirmation page: fetch automatically with a phone prompt
    return (
      <div className="mt-5 border-t pt-5">
        <p className="text-xs text-muted-foreground">
          Enter the phone number used at checkout to see live order status.
        </p>
        <form onSubmit={lookup} className="mt-3 flex gap-2">
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone number used at checkout"
            className="flex-1 rounded-md border border-input px-3 py-2 text-sm"
          />
          <button type="submit" disabled={loading} className="btn-dark !px-4 !py-2 text-xs">
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Check'}
          </button>
        </form>
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
        {order && <OrderSummary order={order} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={lookup} className="space-y-4 rounded-lg border bg-white p-6 text-left">
        <h2 className="font-display text-xl font-bold">Track Your Order</h2>
        <p className="text-sm text-muted-foreground">Enter your order reference and the phone number you used at checkout.</p>
        <input
          required
          value={num}
          onChange={(e) => setNum(e.target.value.toUpperCase())}
          placeholder="Order reference (e.g. AS-261201-ABC123)"
          className="w-full rounded-md border border-input px-3 py-2.5 text-sm"
        />
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone number (e.g. 0300 1234567)"
          className="w-full rounded-md border border-input px-3 py-2.5 text-sm"
        />
        <button type="submit" disabled={loading} className="btn-gold w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Search className="h-4 w-4" /> Find My Order</>}
        </button>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </form>
      {order && <div className="mt-6 text-left"><OrderSummary order={order} /></div>}
    </div>
  );
}

function OrderSummary({ order }: { order: GuestOrder }) {
  const stepIdx = STATUS_STEPS.indexOf(order.status);
  return (
    <div className="rounded-lg border bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-lg font-bold">{order.order_number}</p>
          <p className="text-xs text-muted-foreground">Placed {formatDate(order.created_at)}</p>
        </div>
        <span className="rounded-full bg-gold-pale px-3 py-1 text-xs font-bold uppercase tracking-wide text-charcoal">
          {order.status}
        </span>
      </div>

      {order.status !== 'cancelled' && (
        <div className="mt-5 flex items-center">
          {STATUS_STEPS.map((step, i) => (
            <div key={step} className="flex flex-1 items-center last:flex-none">
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  i <= stepIdx ? 'bg-gold text-charcoal' : 'bg-muted text-muted-foreground'
                }`}
              >
                {i + 1}
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div className={`h-0.5 flex-1 ${i < stepIdx ? 'bg-gold' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>
      )}
      <div className="mt-1.5 flex justify-between text-[10px] uppercase tracking-wide text-muted-foreground">
        {STATUS_STEPS.map((s) => <span key={s}>{s}</span>)}
      </div>

      <div className="mt-5 space-y-2 border-t pt-4">
        {order.items.map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-beige">
              {item.product_image && (
                <Image src={item.product_image} alt={item.product_name} fill sizes="40px" className="object-cover" />
              )}
            </div>
            <p className="min-w-0 flex-1 line-clamp-1 text-sm">{item.product_name}</p>
            <p className="text-xs text-muted-foreground">×{item.quantity}</p>
            <p className="text-sm font-medium">{formatPKR(item.unit_price * item.quantity)}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-1.5 border-t pt-4 text-sm">
        <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
        {order.discount_amount > 0 && <div className="flex justify-between text-green-700"><span>Discount</span><span>-{formatPKR(order.discount_amount)}</span></div>}
        <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{order.delivery_fee === 0 ? 'Free' : formatPKR(order.delivery_fee)}</span></div>
        <div className="flex justify-between font-bold"><span>Total</span><span>{formatPKR(order.total_amount)}</span></div>
      </div>
    </div>
  );
}
