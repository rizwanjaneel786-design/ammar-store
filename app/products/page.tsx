import type { Metadata } from 'next';
import { getProducts, getCategories, getBrandsSafe } from '@/lib/queries';
import { ProductGrid } from '@/components/product/product-grid';
import { FilterSidebar } from '@/components/product/filter-sidebar';
import { SortSelect } from '@/components/product/sort-select';
import { Pagination } from '@/components/product/pagination';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'All Products — Perfumes, Watches, Beauty & Gifts',
  description:
    'Browse the complete Ammar Store catalogue: perfumes, watches, beauty & cosmetics, jewellery, accessories and gifts with prices in PKR. Filter by category, brand, price and availability.',
  alternates: { canonical: `${SITE_URL}/products` },
};

const PAGE_SIZE = 12;

interface SearchParams {
  search?: string;
  category?: string;
  brand?: string;
  min?: string;
  max?: string;
  sort?: string;
  onSale?: string;
  inStock?: string;
  page?: string;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const categories = await getCategories().catch(() => []);
  const brands = await getBrandsSafe();

  // Resolve selected categories including subcategories
  const selectedSlugs = searchParams.category?.split(',').filter(Boolean) ?? [];
  const selectedCatIds: string[] = [];
  for (const slug of selectedSlugs) {
    const cat = categories.find((c) => c.slug === slug);
    if (cat) {
      selectedCatIds.push(cat.id);
      categories.filter((c) => c.parent_id === cat.id).forEach((ch) => selectedCatIds.push(ch.id));
    }
  }

  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const sort = (searchParams.sort as 'featured' | 'newest' | 'bestselling' | 'price_asc' | 'price_desc') || 'featured';

  const { products, total } = await getProducts({
    categoryIds: selectedCatIds.length ? selectedCatIds : undefined,
    brands: searchParams.brand?.split(',').filter(Boolean)
      .map((slug) => brands.find((b) => b.slug === slug)?.id)
      .filter(Boolean) as string[] | undefined,
    minPrice: searchParams.min ? parseFloat(searchParams.min) : undefined,
    maxPrice: searchParams.max ? parseFloat(searchParams.max) : undefined,
    search: searchParams.search,
    sort,
    onSale: searchParams.onSale === 'true',
    inStock: searchParams.inStock === 'true',
    page,
    limit: PAGE_SIZE,
  }).catch(() => ({ products: [], total: 0 }));

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <a href="/" className="hover:text-gold">Home</a> <span className="mx-1">/</span>
        <span className="text-charcoal">All Products</span>
      </nav>
      <h1 className="mt-3 font-display text-3xl font-bold">
        {searchParams.search ? `Search: "${searchParams.search}"` : 'All Products'}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">{total} products found</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <FilterSidebar categories={categories} brands={brands} />
        <div>
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <SortSelect current={sort} />
          </div>
          <ProductGrid products={products} />
          {totalPages > 1 && (
            <Pagination page={page} totalPages={totalPages} />
          )}
        </div>
      </div>
    </div>
  );
}
