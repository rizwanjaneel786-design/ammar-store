'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/lib/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  couponCode: string | null;
  add: (item: CartItem) => void;
  remove: (productId: string, variantName: string | null) => void;
  setQuantity: (productId: string, variantName: string | null, qty: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
  setCoupon: (code: string | null) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      couponCode: null,
      add: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.product_id === item.product_id && i.variant_name === item.variant_name
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product_id === item.product_id && i.variant_name === item.variant_name
                  ? { ...i, quantity: Math.min(i.quantity + item.quantity, Math.max(i.stock, 1)) }
                  : i
              ),
              isOpen: true,
            };
          }
          return { items: [...state.items, item], isOpen: true };
        }),
      remove: (productId, variantName) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.product_id === productId && i.variant_name === variantName)
          ),
        })),
      setQuantity: (productId, variantName, qty) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.product_id === productId && i.variant_name === variantName
                ? { ...i, quantity: Math.max(1, Math.min(qty, Math.max(i.stock, 1))) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      clear: () => set({ items: [], couponCode: null }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      setCoupon: (code) => set({ couponCode: code }),
    }),
    { name: 'ammar-cart' }
  )
);
