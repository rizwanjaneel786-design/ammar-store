'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlistStore } from '@/lib/wishlist-store';
import { useCartStore } from '@/lib/cart-store';
import { getProductsByIds } from '@/lib/queries';
import { formatPKR } from '@/lib/format';
import { AccountNav } from '@/components/account/account-nav';
import Image from 'next/image';
import type { Product } from '@/lib/types';

export default function WishlistPage() {
  const wishlist = useWishlistStore();
  const addToCart = useCartStore((s) => s.add);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProductsByIds(wishlist.ids)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [wishlist.ids]);

  return (
    <div className="container-page py-8">
      <h1 className="font-display text-3xl font-bold">My Wishlist</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <AccountNav />
        <div>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading wishlist...</p>
          ) : products.length === 0 ? (
            <div className="rounded-lg border border-dashed p-12 text-center">
              <Heart className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-4 text-sm text-muted-foreground">Your wishlist is empty.</p>
              <Link href="/products" className="btn-gold mt-4">Discover Products</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="flex items-center gap-4 rounded-lg border bg-white p-4">
                  <Link href={`/products/${p.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-beige">
                    <Image src={p.image_url || '/placeholder.svg'} alt={p.name} fill sizes="80px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${p.slug}`} className="line-clamp-1 font-medium hover:text-gold">{p.name}</Link>
                    <p className="mt-1 font-bold">{formatPKR(p.price)}</p>
                  </div>
                  <button
                    onClick={() =>
                      p.stock > 0 &&
                      addToCart({
                        product_id: p.id, name: p.name, slug: p.slug,
                        image_url: p.image_url, unit_price: p.price,
                        quantity: 1, variant_name: null, stock: p.stock,
                      })
                    }
                    disabled={p.stock === 0}
                    aria-label={`Add ${p.name} to cart`}
                    className="btn-dark !px-4 !py-2 text-xs"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                  </button>
                  <button
                    onClick={() => wishlist.remove(p.id)}
                    aria-label={`Remove ${p.name} from wishlist`}
                    className="rounded-md border p-2 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
