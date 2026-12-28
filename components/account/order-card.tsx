'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatPKR, formatDate } from '@/lib/format';
import type { Order } from '@/lib/types';

export function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const items = order.order_items ?? [];

  return (
    <div className="rounded-lg border bg-white">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-5 text-left"
        aria-expanded={open}
      >
        <div>
          <p className="font-display font-bold">{order.order_number}</p>
          <p className="text-xs text-muted-foreground">{formatDate(order.created_at)} · {items.length} item(s)</p>
        </div>
        <div className="flex items-center gap-4">
          <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
            order.status === 'delivered' ? 'bg-green-100 text-green-800'
            : order.status === 'cancelled' ? 'bg-red-100 text-red-800'
            : 'bg-gold-pale text-charcoal'
          }`}>
            {order.status}
          </span>
          <span className="hidden font-bold sm:block">{formatPKR(order.total_amount)}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open && (
        <div className="border-t p-5">
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-beige">
                  {item.product_image && (
                    <Image src={item.product_image} alt={item.product_name} fill sizes="48px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium">{item.product_name}</p>
                  <p className="text-xs text-muted-foreground">
                    Qty {item.quantity}{item.variant_name ? ` · ${item.variant_name}` : ''}
                  </p>
                </div>
                <span className="text-sm font-semibold">{formatPKR(item.unit_price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-1 border-t pt-4 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPKR(order.subtotal)}</span></div>
            {order.discount_amount > 0 && <div className="flex justify-between text-green-700"><span>Discount</span><span>-{formatPKR(order.discount_amount)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{order.delivery_fee === 0 ? 'Free' : formatPKR(order.delivery_fee)}</span></div>
            <div className="flex justify-between font-bold"><span>Total</span><span>{formatPKR(order.total_amount)}</span></div>
          </div>
          <div className="mt-4 border-t pt-4 text-xs text-muted-foreground">
            <p>Delivering to: {order.customer_name}, {order.address}, {order.city}</p>
            <p className="mt-1">Payment: {order.payment_method === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'} ({order.payment_status})</p>
          </div>
        </div>
      )}
    </div>
  );
}
