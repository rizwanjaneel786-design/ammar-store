import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { AccountNav } from '@/components/account/account-nav';
import { OrderCard } from '@/components/account/order-card';

export const metadata: Metadata = {
  title: 'Order History',
  robots: { index: false, follow: false },
};

export default async function AccountOrdersPage() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) redirect('/account/sign-in?next=/account/orders');

  const { data: orders } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', data.session.user.id)
    .order('created_at', { ascending: false });

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold">Order History</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <AccountNav />
        <div className="space-y-4">
          {orders?.length ? (
            orders.map((o) => <OrderCard key={o.id} order={o} />)
          ) : (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <p className="text-sm text-muted-foreground">No orders yet.</p>
              <a href="/products" className="btn-gold mt-4">Start Shopping</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
