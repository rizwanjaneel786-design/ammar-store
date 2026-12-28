'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, FolderTree, ShoppingCart, Images, Ticket, Users, Settings, ArrowLeft,
} from 'lucide-react';
import { useRequireAdmin } from '@/lib/auth';
import { Loader2 } from 'lucide-react';

const NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Homepage & Banners', href: '/admin/content', icon: Images },
  { label: 'Marketing', href: '/admin/marketing', icon: Ticket },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { loading, ok } = useRequireAdmin();
  const pathname = usePathname();

  if (loading || !ok) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[230px_1fr]">
        <aside>
          <div className="sticky top-32 rounded-lg border bg-charcoal p-3 text-ivory">
            <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-wider text-gold">Admin Dashboard</p>
            <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Admin navigation">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    pathname === n.href ? 'bg-gold text-charcoal' : 'text-ivory/75 hover:bg-ivory/10 hover:text-ivory'
                  }`}
                >
                  <n.icon className="h-4 w-4" /> {n.label}
                </Link>
              ))}
              <Link
                href="/"
                className="mt-2 flex shrink-0 items-center gap-2.5 rounded-md border-t border-ivory/10 px-3 py-2 text-sm text-ivory/60 hover:text-gold lg:border-t-0"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Store
              </Link>
            </nav>
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
