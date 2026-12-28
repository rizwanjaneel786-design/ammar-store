import type { Metadata } from 'next';
import { OrderTracker } from '@/components/order/order-tracker';

export const metadata: Metadata = {
  title: 'Track Your Order',
  description: 'Track your Ammar Store order using your order reference and phone number.',
};

export default function OrderTrackingPage() {
  return (
    <div className="container-page py-16">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold">Track Your Order</h1>
        <p className="mt-2 text-sm text-muted-foreground">Check the live status of your Ammar Store order.</p>
      </div>
      <div className="mt-10">
        <OrderTracker />
      </div>
    </div>
  );
}
