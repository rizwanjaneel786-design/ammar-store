'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, X } from 'lucide-react';
import { formatPKR } from '@/lib/format';
import { useCartStore } from '@/lib/cart-store';
import type { CartItem } from '@/lib/types';

export function CartLineItem({ item }: { item: CartItem }) {
  const { setQuantity, remove } = useCartStore();

  return (
    <div className="flex gap-3 border-b py-3 last:border-0">
      <Link href={`/products/${item.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-beige">
        <Image src={item.image_url || '/placeholder.svg'} alt={item.name} fill sizes="80px" className="object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link href={`/products/${item.slug}`} className="line-clamp-2 text-sm font-medium hover:text-gold">
          {item.name}
        </Link>
        {item.variant_name && <p className="text-xs text-muted-foreground">{item.variant_name}</p>}
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-center rounded-md border">
            <button onClick={() => setQuantity(item.product_id, item.variant_name, item.quantity - 1)} aria-label="Decrease quantity" className="p-1.5">
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-7 text-center text-xs font-medium">{item.quantity}</span>
            <button onClick={() => setQuantity(item.product_id, item.variant_name, item.quantity + 1)} aria-label="Increase quantity" className="p-1.5">
              <Plus className="h-3 w-3" />
            </button>
          </div>
          <span className="text-sm font-bold">{formatPKR(item.unit_price * item.quantity)}</span>
        </div>
      </div>
      <button
        onClick={() => remove(item.product_id, item.variant_name)}
        aria-label={`Remove ${item.name} from cart`}
        className="self-start rounded p-1 text-muted-foreground hover:text-destructive"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
