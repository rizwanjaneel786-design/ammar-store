'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, Minus, Plus, Star, Truck } from 'lucide-react';
import { formatPKR, discountPercent } from '@/lib/format';
import { useCartStore } from '@/lib/cart-store';
import { useWishlistStore } from '@/lib/wishlist-store';
import type { Product } from '@/lib/types';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';

interface QuickViewProps {
  product: Product;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickView({ product, open, onOpenChange }: QuickViewProps) {
  const [qty, setQty] = useState(1);
  const addToCart = useCartStore((s) => s.add);
  const wishlist = useWishlistStore();
  const off = discountPercent(product.price, product.compare_at_price);
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    addToCart({
      product_id: product.id, name: product.name, slug: product.slug,
      image_url: product.image_url, unit_price: product.price,
      quantity: qty, variant_name: null, stock: product.stock,
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>Quick view of {product.name}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-0 sm:grid-cols-2">
          <div className="relative aspect-square bg-beige sm:rounded-l-lg">
            <Image
              src={product.image_url || '/placeholder.svg'}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 100vw, 384px"
              className="object-cover"
            />
            {off && (
              <span className="absolute left-3 top-3 rounded-sm bg-destructive px-2 py-0.5 text-xs font-bold text-white">
                -{off}%
              </span>
            )}
          </div>
          <div className="flex flex-col gap-3 p-6">
            {product.brands?.name && (
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{product.brands.name}</p>
            )}
            <h3 className="font-display text-xl font-semibold leading-snug">{product.name}</h3>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(product.rating_avg) ? 'fill-gold text-gold' : 'text-gray-300'}`} />
              ))}
              <span className="ml-1 text-xs text-muted-foreground">({product.rating_count} reviews)</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold">{formatPKR(product.price)}</span>
              {product.compare_at_price && product.compare_at_price > product.price && (
                <span className="text-sm text-muted-foreground line-through">{formatPKR(product.compare_at_price)}</span>
              )}
            </div>
            <p className="line-clamp-3 text-sm text-muted-foreground">{product.description}</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Truck className="h-3.5 w-3.5 text-gold" /> Cash on Delivery · Free shipping above Rs. 5,000
            </p>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex items-center rounded-md border">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="p-2"><Minus className="h-3.5 w-3.5" /></button>
                <span className="w-8 text-center text-sm font-medium">{qty}</span>
                <button onClick={() => setQty(Math.min(qty + 1, product.stock || 1))} aria-label="Increase quantity" className="p-2"><Plus className="h-3.5 w-3.5" /></button>
              </div>
              <button onClick={handleAdd} disabled={outOfStock} className="btn-dark flex-1 !py-2.5">
                <ShoppingBag className="h-4 w-4" /> {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={() => wishlist.toggle(product.id)}
                aria-label="Toggle wishlist"
                className="rounded-md border p-2.5 hover:bg-muted"
              >
                <Heart className={`h-4 w-4 ${wishlist.ids.includes(product.id) ? 'fill-destructive text-destructive' : ''}`} />
              </button>
            </div>
            <Link href={`/products/${product.slug}`} className="text-center text-xs font-medium text-gold hover:underline">
              View full details →
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
