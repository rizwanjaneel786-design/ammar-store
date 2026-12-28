'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useCartStore } from '@/lib/cart-store';
import { formatPKR } from '@/lib/format';
import { PAKISTAN_CITIES, isValidPkPhone } from '@/lib/constants';
import type { Coupon } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Loader2, Banknote, Landmark, ShieldCheck } from 'lucide-react';

interface GuestOrderResponse {
  id: string;
  order_number: string;
  total_amount: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { session } = useSession();
  const { items, couponCode, clear } = useCartStore();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    customer_name: '', customer_phone: '', customer_email: '', city: '',
    address: '', postal_code: '', notes: '', payment_method: 'cod',
  });

  const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const discount = coupon
    ? coupon.discount_type === 'percent'
      ? Math.round(subtotal * (coupon.discount_value / 100))
      : Math.min(coupon.discount_value, subtotal)
    : 0;
  const deliveryFee = subtotal - discount >= 5000 || subtotal === 0 ? 0 : 199;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  useEffect(() => {
    if (!couponCode) return;
    supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode)
      .eq('is_active', true)
      .maybeSingle()
      .then(({ data }) => data && setCoupon(data as Coupon));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setFieldErrors((e) => ({ ...e, [field]: '' }));
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (form.customer_name.trim().length < 3) errors.customer_name = 'Please enter your full name.';
    if (!isValidPkPhone(form.customer_phone)) errors.customer_phone = 'Enter a valid Pakistani mobile number (e.g. 0300 1234567).';
    if (form.customer_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) errors.customer_email = 'Enter a valid email address.';
    if (!form.city) errors.city = 'Please select your city.';
    if (form.address.trim().length < 10) errors.address = 'Please enter your complete delivery address.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setSubmitting(true);

    const { data, error: rpcError } = await supabase.rpc('place_order', {
      p_order: {
        ...form,
        guest_session_id: session ? undefined : getGuestSessionId(),
        coupon_code: couponCode || '',
      },
      p_items: items.map((i) => ({
        product_id: i.product_id,
        quantity: i.quantity,
        variant_name: i.variant_name,
      })),
    });

    if (rpcError || !data) {
      setSubmitting(false);
      setError(
        (rpcError as Error | null)?.message?.includes('stock')
          ? 'Some items in your cart have low stock. Please update quantities and try again.'
          : 'We could not place your order. Please review your details and try again.'
      );
      return;
    }

    const order = data as GuestOrderResponse;
    clear();
    router.push(`/order-confirmation?order=${order.order_number}`);
  }

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center justify-center gap-5 py-24 text-center">
        <h1 className="font-display text-2xl font-bold">Nothing to check out</h1>
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
        <Link href="/products" className="btn-gold">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <section className="rounded-lg border bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider">Delivery Details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full Name *" error={fieldErrors.customer_name}>
                <Input value={form.customer_name} onChange={(e) => set('customer_name', e.target.value)} placeholder="Ahmed Ali" maxLength={120} />
              </Field>
              <Field label="Phone Number *" error={fieldErrors.customer_phone}>
                <Input value={form.customer_phone} onChange={(e) => set('customer_phone', e.target.value)} placeholder="0300 1234567" type="tel" />
              </Field>
              <Field label="Email (optional)" error={fieldErrors.customer_email}>
                <Input value={form.customer_email} onChange={(e) => set('customer_email', e.target.value)} placeholder="you@example.com" type="email" />
              </Field>
              <Field label="City *" error={fieldErrors.city}>
                <Select value={form.city} onValueChange={(v) => set('city', v)}>
                  <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                  <SelectContent>
                    {PAKISTAN_CITIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Complete Delivery Address *" error={fieldErrors.address} className="sm:col-span-2">
                <Textarea value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="House, street, area..." rows={2} maxLength={500} />
              </Field>
              <Field label="Postal Code (optional)">
                <Input value={form.postal_code} onChange={(e) => set('postal_code', e.target.value)} maxLength={12} />
              </Field>
              <Field label="Order Notes (optional)">
                <Input value={form.notes} onChange={(e) => set('notes', e.target.value)} maxLength={500} />
              </Field>
            </div>
          </section>

          <section className="rounded-lg border bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider">Payment Method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => set('payment_method', 'cod')}
                className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${form.payment_method === 'cod' ? 'border-gold bg-gold-pale' : 'hover:border-charcoal'}`}
              >
                <Banknote className="mt-0.5 h-5 w-5 text-gold" />
                <span>
                  <span className="block text-sm font-semibold">Cash on Delivery</span>
                  <span className="block text-xs text-muted-foreground">Pay in cash when your order arrives.</span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => set('payment_method', 'bank_transfer')}
                className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${form.payment_method === 'bank_transfer' ? 'border-gold bg-gold-pale' : 'hover:border-charcoal'}`}
              >
                <Landmark className="mt-0.5 h-5 w-5 text-gold" />
                <span>
                  <span className="block text-sm font-semibold">Bank Transfer</span>
                  <span className="block text-xs text-muted-foreground">Transfer details shared after ordering.</span>
                </span>
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Online card payments will be enabled after gateway configuration and testing.
            </p>
          </section>
        </div>

        <aside className="h-fit rounded-lg border bg-white p-5 lg:sticky lg:top-32">
          <h2 className="text-sm font-bold uppercase tracking-wider">Order Summary</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
            {items.map((i) => (
              <div key={`${i.product_id}-${i.variant_name ?? ''}`} className="flex gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-beige">
                  <Image src={i.image_url || '/placeholder.svg'} alt={i.name} fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-medium">{i.name}</p>
                  <p className="text-xs text-muted-foreground">Qty {i.quantity}{i.variant_name ? ` · ${i.variant_name}` : ''}</p>
                </div>
                <span className="text-sm font-semibold">{formatPKR(i.unit_price * i.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPKR(subtotal)}</span></div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700"><span>Discount</span><span>-{formatPKR(discount)}</span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}</span></div>
            <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span>{formatPKR(total)}</span></div>
          </div>

          {error && <p className="mt-4 rounded-md bg-red-50 p-3 text-xs text-destructive">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-gold mt-5 w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : `Place Order · ${formatPKR(total)}`}
          </button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            By placing this order you agree to our Terms and Conditions.
          </p>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label, error, children, className = '',
}: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="text-xs font-medium">{label}</Label>
      <div className="mt-1.5">{children}</div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function getGuestSessionId(): string {
  const KEY = 'ammar-guest-session';
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}
