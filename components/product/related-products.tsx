import { ProductCarousel } from '@/components/home/product-carousel';
import { ProductCard } from '@/components/product/product-card';
import { Section } from '@/components/home/section';
import type { Product } from '@/lib/types';

export function RelatedProducts({ products }: { products: Product[] }) {
  return (
    <Section title="You May Also Like" subtitle="Similar products from this collection">
      <div className="container-page">
        <ProductCarousel ariaLabel="Related products">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </ProductCarousel>
      </div>
    </Section>
  );
}
