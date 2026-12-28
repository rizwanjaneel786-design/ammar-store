import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { getProducts, getCategories, getBrandsSafe } from '@/lib/queries';
import { ProductGrid } from '@/components/product/product-grid';
import { FilterSidebar } from '@/components/product/filter-sidebar';
import { SortSelect } from '@/components/product/sort-select';
import { Pagination } from '@/components/product/pagination';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { SITE_URL } from '@/lib/site';

const PAGE_SIZE = 12;

interface Props {
  params: { slug: string };
  searchParams: Record<string, string | undefined>;
}

async function getCategory(slug: string) {
  try {
    const { data, error } = await supabase.from('categories').select('*').eq('slug', slug).maybeSingle();
    if (error) throw error;
    return data;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await getCategory(params.slug);
  if (!category) return { title: 'Category Not Found' };
  return {
    title: `${category.name} — Shop Online in Pakistan`,
    description: category.description || `Shop ${category.name} online at Ammar Store with delivery across Pakistan.`,
    alternates: { canonical: `${SITE_URL}/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await getCategory(params.slug);
  if (!category) notFound();

  const [categories, brands] = await Promise.all([
    getCategories().catch(() => []),
    getBrandsSafe(),
  ]);

  const childCats = categories.filter((c) => c.parent_id === category.id);
  const categoryIds = [category.id, ...childCats.map((c) => c.id)];
  const page = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const sort = (searchParams.sort as 'featured' | 'newest' | 'bestselling' | 'price_asc' | 'price_desc') || 'featured';

  const { products, total } = await getProducts({
    categoryIds,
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
  const parent = category.parent_id ? categories.find((c) => c.id === category.parent_id) : null;

  return (
    <div className="pb-8">
      <section className="relative h-48 bg-charcoal sm:h-64">
        {category.image_url && (
          <img src={category.image_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        )}
        <div className="absolute inset-0 flex items-end">
          <div className="container-page pb-6">
            <h1 className="font-display text-3xl font-bold text-ivory sm:text-4xl">{category.name}</h1>
            {category.description && (
              <p className="mt-2 max-w-xl text-sm text-ivory/80">{category.description}</p>
            )}
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            ...(parent ? [{ label: parent.name, href: `/category/${parent.slug}` }] : []),
            { label: category.name },
          ]}
        />

        {childCats.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {childCats.map((ch) => (
              <a
                key={ch.id}
                href={`/category/${ch.slug}`}
                className="rounded-full border bg-white px-4 py-1.5 text-xs font-medium transition-colors hover:bg-gold hover:text-charcoal"
              >
                {ch.name}
              </a>
            ))}
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
          <FilterSidebar categories={categories} brands={brands} />
          <div>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{total} products</p>
              <SortSelect current={sort} />
            </div>
            <ProductGrid products={products} />
            {totalPages > 1 && <Pagination page={page} totalPages={totalPages} />}
          </div>
        </div>
      </div>
    </div>
  );
}
