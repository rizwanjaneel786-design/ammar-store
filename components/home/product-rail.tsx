import { ProductCarousel } from './product-carousel';
import { ProductCard } from '@/components/product/product-card';
import type { Product } from '@/lib/types';

export function ProductRail({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <div className="container-page">
      <ProductCarousel ariaLabel="Product carousel">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </ProductCarousel>
    </div>
  );
}
