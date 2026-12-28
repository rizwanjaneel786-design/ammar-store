import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { AccountNav } from '@/components/account/account-nav';

export const metadata: Metadata = {
  title: 'My Account',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) redirect('/account/sign-in?next=/account');

  const user = data.session.user;

  const { count: orderCount } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  const { data: recentOrders } = await supabase
    .from('orders')
    .select('order_number, status, total_amount, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3);

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold">My Account</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Hello{user.user_metadata?.display_name ? `, ${user.user_metadata.display_name}` : ''} — {user.email}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <AccountNav />
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border bg-white p-5">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Orders</p>
              <p className="mt-1 font-display text-2xl font-bold">{orderCount ?? 0}</p>
            </div>
            <div className="rounded-lg border bg-white p-5">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Email</p>
              <p className="mt-1 line-clamp-1 text-sm font-medium">{user.email}</p>
            </div>
            <div className="rounded-lg border bg-white p-5">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Member Since</p>
              <p className="mt-1 text-sm font-medium">
                {new Date(user.created_at).toLocaleDateString('en-PK', { month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          <div className="rounded-lg border bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider">Recent Orders</h2>
            {recentOrders?.length ? (
              <ul className="mt-4 divide-y">
                {recentOrders.map((o) => (
                  <li key={o.order_number} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-semibold">{o.order_number}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(o.created_at).toLocaleDateString('en-PK')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-gold-pale px-2.5 py-1 text-xs font-semibold capitalize">{o.status}</span>
                      <span className="font-bold">Rs. {Number(o.total_amount).toLocaleString()}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">No orders yet. <a href="/products" className="text-gold hover:underline">Start shopping →</a></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
