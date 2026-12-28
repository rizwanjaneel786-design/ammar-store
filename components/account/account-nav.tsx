'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, LogOut, Package, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

const LINKS = [
  { label: 'Overview', href: '/account', icon: User },
  { label: 'Order History', href: '/account/orders', icon: Package },
  { label: 'Wishlist', href: '/account/wishlist', icon: Heart },
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Account navigation">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`flex shrink-0 items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
            pathname === l.href ? 'bg-charcoal text-ivory' : 'hover:bg-muted'
          }`}
        >
          <l.icon className="h-4 w-4" /> {l.label}
        </Link>
      ))}
      <button
        onClick={signOut}
        className="flex shrink-0 items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-destructive hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" /> Sign Out
      </button>
    </nav>
  );
}
