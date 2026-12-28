import type { Metadata } from 'next';
import { CheckCircle2, Package, MessageCircle } from 'lucide-react';
import { OrderTracker } from '@/components/order/order-tracker';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Order Confirmation',
  description: 'Your Ammar Store order has been placed successfully.',
  robots: { index: false, follow: false },
};

export default function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  const orderNumber = searchParams.order;

  if (!orderNumber) {
    return (
      <div className="container-page py-24 text-center">
        <h1 className="font-display text-2xl font-bold">Order not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">We could not find an order reference.</p>
        <a href="/products" className="btn-gold mt-6">Continue Shopping</a>
      </div>
    );
  }

  return (
    <div className="container-page max-w-2xl py-16 text-center">
      <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
      <h1 className="mt-6 font-display text-3xl font-bold">Thank you for your order!</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Your order has been placed successfully. Please save your order reference for tracking.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-xl border bg-white p-6 text-left">
        <div className="flex items-center justify-between rounded-lg bg-ivory p-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Order Reference</p>
            <p className="mt-1 font-display text-xl font-bold tracking-wide text-charcoal">{orderNumber}</p>
          </div>
          <Package className="h-8 w-8 text-gold" />
        </div>
        <OrderTracker orderNumber={orderNumber} />
        <div className="mt-5 space-y-2 text-sm text-muted-foreground">
          <p>
            Payment method: <strong className="text-charcoal">Cash on Delivery or Bank Transfer</strong> — our team
            will call to confirm your order and share payment details if needed.
          </p>
          <p>
            Questions about this order? Message us on WhatsApp with your order reference.
          </p>
        </div>
        <a
          href={`https://wa.me/923000000000?text=${encodeURIComponent(`Hello! I would like to ask about my order ${orderNumber}.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-dark mt-4 w-full"
        >
          <MessageCircle className="h-4 w-4" /> Contact on WhatsApp
        </a>
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <a href="/products" className="btn-gold">Continue Shopping</a>
        <a href="/order-tracking" className="btn-outline">Track Another Order</a>
      </div>
    </div>
  );
}
