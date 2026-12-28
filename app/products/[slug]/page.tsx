import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getProductBySlug, getProductReviews, getProducts } from '@/lib/queries';
import { ProductGallery } from '@/components/product/product-gallery';
import { ProductPurchase } from '@/components/product/product-purchase';
import { ProductTabs } from '@/components/product/product-tabs';
import { RelatedProducts } from '@/components/product/related-products';
import { RecentlyViewed } from '@/components/product/recently-viewed';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { SITE_URL } from '@/lib/site';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug).catch(() => null);
  if (!product) return { title: 'Product Not Found' };
  return {
    title: product.name,
    description: product.description?.slice(0, 160) || `Buy ${product.name} online in Pakistan at Ammar Store.`,
    alternates: { canonical: `${SITE_URL}/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 160) || '',
      images: product.image_url ? [{ url: product.image_url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    getProductReviews(product.id).catch(() => []),
    product.category_id
      ? getProducts({ categoryIds: [product.category_id], limit: 8, excludeIds: [product.id] }).catch(() => ({ products: [] }))
      : Promise.resolve({ products: [] }),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image_url,
    sku: product.sku,
    brand: product.brands?.name ? { '@type': 'Brand', name: product.brands.name } : undefined,
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: 'PKR',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    ...(product.rating_count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating_avg,
            reviewCount: product.rating_count,
          },
        }
      : {}),
  };

  return (
    <div className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Products', href: '/products' },
          ...(product.categories ? [{ label: product.categories.name, href: `/category/${product.categories.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery
          images={product.product_images?.length
            ? product.product_images.map((i) => ({ url: i.image_url, alt: i.alt_text || product.name }))
            : [{ url: product.image_url || '/placeholder.svg', alt: product.name }]}
        />
        <ProductPurchase product={product} />
      </div>

      <ProductTabs product={product} reviews={reviews} />

      <RecentlyViewed currentId={product.id} />

      {related.products.length > 0 && (
        <RelatedProducts products={related.products} />
      )}
    </div>
  );
}
