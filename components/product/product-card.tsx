'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Eye, ShoppingBag, Star } from 'lucide-react';
import { formatPKR, discountPercent } from '@/lib/format';
import { useCartStore } from '@/lib/cart-store';
import { useWishlistStore } from '@/lib/wishlist-store';
import type { Product } from '@/lib/types';
import { QuickView } from '@/components/product/quick-view';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product }: ProductCardProps) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const addToCart = useCartStore((s) => s.add);
  const wishlist = useWishlistStore();
  const inWishlist = wishlist.ids.includes(product.id);
  const off = discountPercent(product.price, product.compare_at_price);
  const outOfStock = product.stock <= 0;

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-lg border bg-white transition-all hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-beige">
        <Link href={`/products/${product.slug}`} aria-label={product.name}>
          <Image
            src={product.image_url || '/placeholder.svg'}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${outOfStock ? 'opacity-60' : ''}`}
          />
        </Link>

        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {off && (
            <span className="rounded-sm bg-destructive px-1.5 py-0.5 text-[11px] font-bold text-white">-{off}%</span>
          )}
          {product.is_bestseller && !off && (
            <span className="rounded-sm bg-charcoal px-1.5 py-0.5 text-[11px] font-semibold text-ivory">Bestseller</span>
          )}
          {outOfStock && (
            <span className="rounded-sm bg-muted-foreground px-1.5 py-0.5 text-[11px] font-semibold text-white">Out of Stock</span>
          )}
        </div>

        <button
          onClick={() => wishlist.toggle(product.id)}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2 top-2 rounded-full bg-white/90 p-2 shadow transition-transform hover:scale-110"
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-destructive text-destructive' : 'text-charcoal'}`} />
        </button>

        <div className="absolute inset-x-2 bottom-2 flex gap-2 opacity-100 transition-all duration-300 lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          <button
            onClick={() => setQuickViewOpen(true)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-charcoal/90 py-2 text-xs font-semibold text-ivory backdrop-blur transition-colors hover:bg-charcoal"
          >
            <Eye className="h-3.5 w-3.5" /> Quick View
          </button>
          <button
            onClick={() =>
              !outOfStock &&
              addToCart({
                product_id: product.id, name: product.name, slug: product.slug,
                image_url: product.image_url, unit_price: product.price,
                quantity: 1, variant_name: null, stock: product.stock,
              })
            }
            disabled={outOfStock}
            aria-label="Add to cart"
            className="flex items-center justify-center rounded-md bg-gold px-3 text-charcoal transition-colors hover:bg-gold-dark disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        {product.brands?.name && (
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{product.brands.name}</p>
        )}
        <Link href={`/products/${product.slug}`} className="line-clamp-2 text-sm font-medium leading-snug text-charcoal hover:text-gold">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1">
          <div className="flex items-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3 w-3 ${i < Math.round(product.rating_avg) ? 'fill-gold text-gold' : 'text-gray-300'}`}
              />
            ))}
          </div>
          {product.rating_count > 0 && (
            <span className="text-[11px] text-muted-foreground">({product.rating_count})</span>
          )}
        </div>
        <div className="mt-auto flex items-baseline gap-2 pt-1.5">
          <span className="text-sm font-bold text-charcoal">{formatPKR(product.price)}</span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="text-xs text-muted-foreground line-through">{formatPKR(product.compare_at_price)}</span>
          )}
        </div>
      </div>

      <QuickView product={product} open={quickViewOpen} onOpenChange={setQuickViewOpen} />
    </div>
  );
}
