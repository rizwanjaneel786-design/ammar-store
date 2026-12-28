'use client';

import { useCartStore } from '@/lib/cart-store';
import type { CartItem } from '@/lib/types';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { CartLineItem } from '@/components/cart/cart-line-item';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { formatPKR } from '@/lib/format';

export function CartDrawer() {
  const { items, isOpen, closeCart } = useCartStore();
  const subtotal = items.reduce((s, i) => s + i.unit_price * i.quantity, 0);

  return (
    <Sheet open={isOpen} onOpenChange={(o) => !o && closeCart()}>
      <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle className="flex items-center gap-2 font-display text-lg">
            <ShoppingBag className="h-5 w-5 text-gold" /> Your Cart ({items.length})
          </SheetTitle>
          <SheetDescription className="sr-only">Shopping cart</SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
            <Link href="/products" onClick={closeCart} className="btn-gold">Start Shopping</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <CartLineItem key={`${item.product_id}-${item.variant_name ?? ''}`} item={item} />
              ))}
            </div>
            <div className="border-t p-5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold">{formatPKR(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Delivery calculated at checkout. Free above Rs. 5,000.
              </p>
              <div className="mt-4 grid gap-2">
                <Link href="/checkout" onClick={closeCart} className="btn-gold w-full">Proceed to Checkout</Link>
                <Link href="/cart" onClick={closeCart} className="btn-outline w-full !py-2.5">View Cart</Link>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export type { CartItem };
