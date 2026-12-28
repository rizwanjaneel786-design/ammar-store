'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Search, Heart, ShoppingBag, Menu, X, User, ChevronDown, Sparkles, Clock, Gift, Sparkle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useCartStore } from '@/lib/cart-store';
import { useWishlistStore } from '@/lib/wishlist-store';
import { useSession } from '@/lib/auth';
import type { Category } from '@/lib/types';
import {
  Sheet, SheetContent, SheetTrigger, SheetTitle,
} from '@/components/ui/sheet';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'All Products', href: '/products' },
  { label: 'New Arrivals', href: '/products?sort=newest' },
  { label: 'Bestsellers', href: '/products?sort=bestselling' },
  { label: 'Sale', href: '/products?onSale=true' },
  { label: 'Gift Finder', href: '/gifts' },
];

const MEGA_GROUPS: { label: string; icon: React.ElementType; match: (slug: string) => boolean; image: string }[] = [
  { label: 'Perfumes', icon: Sparkles, match: (s) => s === 'perfumes', image: 'https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { label: 'Watches', icon: Clock, match: (s) => s === 'watches', image: 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { label: 'Beauty & Cosmetics', icon: Sparkle, match: (s) => s === 'beauty-cosmetics', image: 'https://images.pexels.com/photos/2112866/pexels-photo-2112866.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { label: 'Gifts', icon: Gift, match: (s) => s === 'gift-items', image: 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=400' },
  { label: 'Accessories', icon: ShoppingBag, match: (s) => ['fashion-accessories', 'jewellery'].includes(s), image: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=400' },
];

interface HeaderProps {
  categories: Category[];
  announcement: { messages: string[] };
}

export function Header({ categories, announcement }: HeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const pathname = usePathname();
  const { items, openCart } = useCartStore();
  const wishlist = useWishlistStore();
  const { session } = useSession();
  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const msgs = announcement?.messages ?? [];
    if (msgs.length > 1) {
      const t = setInterval(() => setMessageIndex((i) => (i + 1) % msgs.length), 4000);
      return () => clearInterval(t);
    }
  }, [announcement]);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const topCategories = categories.filter((c) => !c.parent_id);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      setSearchOpen(false);
      window.location.href = `/products?search=${encodeURIComponent(query.trim())}`;
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="bg-charcoal text-ivory">
        <div className="container-page flex h-9 items-center justify-center overflow-hidden">
          {announcement?.messages?.length > 0 && (
            <p key={messageIndex} className="animate-fade-up text-center text-xs tracking-wide sm:text-[13px]">
              {announcement.messages[messageIndex]}
            </p>
          )}
        </div>
      </div>

      {/* Main header */}
      <div className={`bg-white/95 backdrop-blur transition-shadow ${scrolled ? 'shadow-md' : 'border-b'}`}>
        <div className="container-page flex h-16 items-center gap-4 lg:h-20">
          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button aria-label="Open menu" className="rounded-md p-2 hover:bg-muted lg:hidden">
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto p-0">
              <SheetTitle className="border-b px-6 py-4 font-display text-lg tracking-wide">AMMAR STORE</SheetTitle>
              <nav className="px-3 py-4">
                {NAV_LINKS.map((l) => (
                  <Link key={l.href} href={l.href} className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">
                    {l.label}
                  </Link>
                ))}
                <p className="mt-4 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Categories</p>
                {topCategories.map((c) => (
                  <Link key={c.id} href={`/category/${c.slug}`} className="block rounded-md px-3 py-2 text-sm hover:bg-muted">
                    {c.name}
                  </Link>
                ))}
                <div className="mt-4 border-t pt-4">
                  {session ? (
                    <>
                      <Link href="/account" className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">My Account</Link>
                      <button onClick={handleSignOut} className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted">Sign Out</button>
                    </>
                  ) : (
                    <Link href="/account/sign-in" className="block rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">Sign In / Register</Link>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link href="/" className="shrink-0" aria-label="Ammar Store home">
            <span className="font-display text-xl font-bold tracking-[0.2em] text-charcoal sm:text-2xl">
              AMMAR<span className="text-gold"> STORE</span>
            </span>
          </Link>

          {/* Search — desktop */}
          <form onSubmit={submitSearch} className="mx-4 hidden flex-1 md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search perfumes, watches, gifts..."
                className="w-full rounded-md border border-input bg-ivory/60 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-gold focus:bg-white"
                aria-label="Search products"
              />
            </div>
          </form>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-1">
            <button
              aria-label="Search"
              onClick={() => setSearchOpen(!searchOpen)}
              className="rounded-md p-2 hover:bg-muted md:hidden"
            >
              <Search className="h-5 w-5" />
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button aria-label="Account" className="rounded-md p-2 hover:bg-muted">
                  <User className="h-5 w-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {session ? (
                  <>
                    <DropdownMenuItem asChild><Link href="/account">My Account</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/account/orders">My Orders</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/account/wishlist">Wishlist</Link></DropdownMenuItem>
                    <DropdownMenuItem onClick={handleSignOut} className="text-destructive">Sign Out</DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem asChild><Link href="/account/sign-in">Sign In</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/account/sign-up">Create Account</Link></DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/account/wishlist" aria-label="Wishlist" className="relative rounded-md p-2 hover:bg-muted">
              <Heart className="h-5 w-5" />
              {wishlist.ids.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal">
                  {wishlist.ids.length}
                </span>
              )}
            </Link>

            <button onClick={openCart} aria-label="Cart" className="relative rounded-md p-2 hover:bg-muted">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-charcoal">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search — mobile */}
        {searchOpen && (
          <form onSubmit={submitSearch} className="border-t px-4 py-3 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-md border border-input bg-ivory/60 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gold focus:bg-white"
                aria-label="Search products"
              />
            </div>
          </form>
        )}

        {/* Nav — desktop */}
        <nav className="hidden border-t lg:block" aria-label="Main navigation">
          <div className="container-page flex items-center gap-1">
            {topCategories.slice(0, 6).map((cat) => {
              const group = MEGA_GROUPS.find((g) => g.match(cat.slug));
              const children = categories.filter((c) => c.parent_id === cat.id);
              const hasMega = group && children.length > 0;
              return (
                <div key={cat.id} className="group relative">
                  <Link
                    href={`/category/${cat.slug}`}
                    className="flex items-center gap-1 px-4 py-3 text-[13px] font-semibold uppercase tracking-wide text-charcoal transition-colors hover:text-gold"
                  >
                    {cat.name}
                    {hasMega && <ChevronDown className="h-3.5 w-3.5" />}
                  </Link>
                  {hasMega && (
                    <div className="invisible absolute left-0 top-full z-50 w-[560px] rounded-b-md border bg-white opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
                      <div className="grid grid-cols-[1fr_200px]">
                        <div className="grid grid-cols-2 gap-x-6 gap-y-1 p-6">
                          <Link href={`/category/${cat.slug}`} className="col-span-2 pb-2 text-sm font-bold text-charcoal hover:text-gold">
                            Shop All {cat.name}
                          </Link>
                          {children.map((ch) => (
                            <Link key={ch.id} href={`/category/${ch.slug}`} className="rounded px-1 py-1.5 text-sm text-muted-foreground hover:text-charcoal">
                              {ch.name}
                            </Link>
                          ))}
                        </div>
                        <div className="relative hidden sm:block">
                          <Image
                            src={group.image}
                            alt={cat.name}
                            fill
                            sizes="200px"
                            className="rounded-bl-md object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {NAV_LINKS.slice(1).map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="px-4 py-3 text-[13px] font-semibold uppercase tracking-wide text-charcoal transition-colors hover:text-gold"
              >
                {l.label === 'All Products' ? 'All Products' : l.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
