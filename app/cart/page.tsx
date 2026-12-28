'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShoppingBag, Tag, Loader2, X } from 'lucide-react';
import { formatPKR } from '@/lib/format';
import { useCartStore } from '@/lib/cart-store';
import { supabase } from '@/lib/supabase';
import { CartLineItem } from '@/components/cart/cart-line-item';
import type { Coupon } from '@/lib/types';

export default function CartPage() {
  const { items, couponCode, setCoupon } = useCartStore();
  const [code, setCode] = useState(couponCode || '');
  const [coupon, setCouponData] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [checking, setChecking] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);

  useEffect(() => {
    if (!couponCode) {
      setCouponData(null);
      return;
    }
    supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode)
      .eq('is_active', true)
      .maybeSingle()
      .then(({ data }) => {
        if (data && subtotal >= (data as Coupon).min_order_amount) setCouponData(data as Coupon);
        else setCouponData(null);
      });
  }, [couponCode, subtotal]);

  const discount = coupon
    ? coupon.discount_type === 'percent'
      ? Math.round(subtotal * (coupon.discount_value / 100))
      : Math.min(coupon.discount_value, subtotal)
    : 0;
  const deliveryFee = subtotal - discount >= 5000 || subtotal === 0 ? 0 : 199;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  async function applyCoupon() {
    setCouponError('');
    if (!code.trim()) return;
    setChecking(true);
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.trim().toUpperCase())
      .eq('is_active', true)
      .maybeSingle();
    setChecking(false);
    if (error || !data) {
      setCouponError('This coupon code is not valid.');
      return;
    }
    const c = data as Coupon;
    if (c.expires_at && new Date(c.expires_at) < new Date()) {
      setCouponError('This coupon has expired.');
      return;
    }
    if (subtotal < c.min_order_amount) {
      setCouponError(`Coupon requires a minimum order of ${formatPKR(c.min_order_amount)}.`);
      return;
    }
    setCoupon(c.code);
    setCouponData(c);
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center justify-center gap-5 py-24 text-center">
        <ShoppingBag className="h-14 w-14 text-muted-foreground/40" />
        <h1 className="font-display text-2xl font-bold">Your cart is empty</h1>
        <p className="text-sm text-muted-foreground">Discover our latest collections and find something special.</p>
        <Link href="/products" className="btn-gold">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold">Shopping Cart</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="rounded-lg border bg-white p-5">
          {items.map((item) => (
            <CartLineItem key={`${item.product_id}-${item.variant_name ?? ''}`} item={item} />
          ))}
          <Link href="/products" className="mt-4 inline-block text-sm font-medium text-gold hover:underline">
            ← Continue Shopping
          </Link>
        </div>

        <aside className="h-fit rounded-lg border bg-white p-5 lg:sticky lg:top-32">
          <h2 className="text-sm font-bold uppercase tracking-wider">Order Summary</h2>
          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatPKR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Discount ({couponCode})</span>
                <span>-{formatPKR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-medium">{deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <span>Total</span>
              <span>{formatPKR(total)}</span>
            </div>
          </div>

          <div className="mt-5 border-t pt-4">
            <label htmlFor="coupon" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Coupon Code
            </label>
            <div className="mt-2 flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="coupon"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Enter code"
                  className="w-full rounded-md border border-input py-2 pl-9 pr-3 text-sm uppercase"
                />
              </div>
              <button onClick={applyCoupon} disabled={checking} className="btn-dark !px-4 !py-2 text-xs">
                {checking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Apply'}
              </button>
            </div>
            {couponError && <p className="mt-2 text-xs text-destructive">{couponError}</p>}
            {coupon && (
              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-green-700">
                Coupon "{coupon.code}" applied
                <button onClick={() => { setCoupon(null); setCode(''); }} aria-label="Remove coupon">
                  <X className="h-3 w-3" />
                </button>
              </p>
            )}
          </div>

          <Link href="/checkout" className="btn-gold mt-5 w-full">Proceed to Checkout</Link>
        </aside>
      </div>
    </div>
  );
}
