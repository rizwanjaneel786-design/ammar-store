'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Minus, Plus, ShoppingBag, Star, Truck, RotateCcw, ShieldCheck, Zap } from 'lucide-react';
import { formatPKR, discountPercent } from '@/lib/format';
import { useCartStore } from '@/lib/cart-store';
import { useWishlistStore } from '@/lib/wishlist-store';
import { useRecentStore } from '@/lib/recent-store';
import type { Product, ProductVariant } from '@/lib/types';

export function ProductPurchase({ product }: { product: Product }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState<ProductVariant | null>(
    (product.product_variants as ProductVariant[] | undefined)?.[0] ?? null
  );
  const addToCart = useCartStore((s) => s.add);
  const wishlist = useWishlistStore();
  const pushRecent = useRecentStore((s) => s.push);
  const inWishlist = wishlist.ids.includes(product.id);
  const off = discountPercent(product.price, product.compare_at_price);
  const outOfStock = product.stock <= 0;

  useEffect(() => {
    pushRecent(product.id);
  }, [product.id, pushRecent]);

  const finalPrice = product.price + (variant?.price_adjustment ?? 0);

  function handleAdd() {
    addToCart({
      product_id: product.id,
      name: product.name,
      slug: product.slug,
      image_url: product.image_url,
      unit_price: finalPrice,
      quantity: qty,
      variant_name: variant ? `${variant.variant_name}: ${variant.variant_value}` : null,
      stock: variant?.stock ?? product.stock,
    });
  }

  function handleBuyNow() {
    handleAdd();
    router.push('/checkout');
  }

  return (
    <div className="flex flex-col gap-4">
      {product.brands?.name && (
        <p className="text-xs uppercase tracking-[0.2em] text-gold">{product.brands.name}</p>
      )}
      <h1 className="font-display text-3xl font-bold leading-tight">{product.name}</h1>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`h-4 w-4 ${i < Math.round(product.rating_avg) ? 'fill-gold text-gold' : 'text-gray-300'}`} />
          ))}
        </div>
        <span className="text-muted-foreground">
          {product.rating_count > 0 ? `${product.rating_avg} (${product.rating_count} reviews)` : 'No reviews yet'}
        </span>
        {product.sku && <span className="text-muted-foreground">| SKU: {product.sku}</span>}
      </div>

      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-bold">{formatPKR(finalPrice)}</span>
        {product.compare_at_price && product.compare_at_price > product.price && (
          <>
            <span className="text-lg text-muted-foreground line-through">{formatPKR(product.compare_at_price)}</span>
            <span className="rounded-sm bg-destructive px-2 py-0.5 text-xs font-bold text-white">Save {off}%</span>
          </>
        )}
      </div>

      <p className={`text-sm font-medium ${outOfStock ? 'text-destructive' : 'text-green-600'}`}>
        {outOfStock ? 'Out of Stock' : product.stock <= 5 ? `Only ${product.stock} left in stock` : 'In Stock'}
      </p>

      {product.description && (
        <p className="text-sm leading-relaxed text-muted-foreground">{product.description}</p>
      )}

      {product.product_variants && product.product_variants.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Options</p>
          <div className="flex flex-wrap gap-2">
            {(product.product_variants as ProductVariant[]).map((v) => (
              <button
                key={v.id}
                onClick={() => setVariant(v)}
                className={`rounded-md border px-4 py-2 text-sm transition-colors ${
                  variant?.id === v.id ? 'border-gold bg-gold-pale font-medium' : 'hover:border-charcoal'
                }`}
              >
                {v.variant_value}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-md border">
          <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease quantity" className="p-3">
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-10 text-center text-sm font-bold">{qty}</span>
          <button
            onClick={() => setQty(Math.min(qty + 1, (variant?.stock ?? product.stock) || 1))}
            aria-label="Increase quantity"
            className="p-3"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button onClick={handleAdd} disabled={outOfStock} className="btn-dark flex-1 sm:flex-none sm:px-10">
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </button>
        <button onClick={handleBuyNow} disabled={outOfStock} className="btn-gold flex-1 sm:flex-none sm:px-10">
          <Zap className="h-4 w-4" /> Buy Now
        </button>
        <button
          onClick={() => wishlist.toggle(product.id)}
          aria-label="Toggle wishlist"
          className="rounded-md border p-3 transition-colors hover:bg-muted"
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-destructive text-destructive' : ''}`} />
        </button>
      </div>

      <div className="mt-4 grid gap-3 rounded-lg bg-ivory p-4 text-sm sm:grid-cols-3">
        <p className="flex items-center gap-2">
          <Truck className="h-4 w-4 shrink-0 text-gold" /> Delivery across Pakistan, COD available
        </p>
        <p className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 shrink-0 text-gold" /> 7-day easy return policy
        </p>
        <p className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-gold" /> Secure checkout
        </p>
      </div>
    </div>
  );
}
