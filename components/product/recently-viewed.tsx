'use client';

import { useEffect, useState } from 'react';
import { getProductsByIds } from '@/lib/queries';
import { ProductCarousel } from '@/components/home/product-carousel';
import { ProductCard } from '@/components/product/product-card';
import { useRecentStore } from '@/lib/recent-store';
import type { Product } from '@/lib/types';

export function RecentlyViewed({ currentId }: { currentId?: string }) {
  const ids = useRecentStore((s) => s.ids);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const filtered = ids.filter((id) => id !== currentId);
    if (!filtered.length) {
      setProducts([]);
      return;
    }
    getProductsByIds(filtered.slice(0, 8)).then(setProducts).catch(() => setProducts([]));
  }, [ids, currentId]);

  if (products.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="section-title container-page mb-6">Recently Viewed</h2>
      <div className="container-page">
        <ProductCarousel ariaLabel="Recently viewed products">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ProductCarousel>
      </div>
    </section>
  );
}
