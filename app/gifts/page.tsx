import type { Metadata } from 'next';
import Link from 'next/link';
import { Gift } from 'lucide-react';
import { getCategories, getProducts, getGiftCollections, getStoreSetting } from '@/lib/queries';
import { ProductGrid } from '@/components/product/product-grid';
import { ProductCarousel } from '@/components/home/product-carousel';
import { ProductCard } from '@/components/product/product-card';
import { Breadcrumbs } from '@/components/shared/breadcrumbs';
import { NewsletterForm } from '@/components/home/newsletter-form';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Gift Finder — Gifts for Every Occasion & Budget',
  description:
    'Find the perfect gift at Ammar Store: birthday gifts, anniversary gifts, wedding gifts, gifts for him and her. Shop by occasion, recipient and budget in PKR with delivery across Pakistan.',
  alternates: { canonical: `${SITE_URL}/gifts` },
};

const OCCASIONS = ['birthday', 'anniversary', 'wedding', 'eid', 'valentines-day', 'graduation'];
const RECIPIENTS = ['him', 'her', 'friends', 'family'];

interface Props {
  searchParams: { occasion?: string; recipient?: string; min?: string; max?: string };
}

export default async function GiftsPage({ searchParams }: Props) {
  const { occasion, recipient } = searchParams;
  const min = searchParams.min ? parseFloat(searchParams.min) : undefined;
  const max = searchParams.max ? parseFloat(searchParams.max) : undefined;

  // Map gift filter context to relevant categories
  const categories = await getCategories().catch(() => []);
  let catIds: string[] | undefined;
  if (occasion) {
    const map: Record<string, string> = {
      birthday: 'birthday-gifts', anniversary: 'anniversary-gifts',
      wedding: 'wedding-gifts', eid: 'gift-items',
      'valentines-day': 'gifts-for-her', graduation: 'gift-items',
    };
    const slugs = [map[occasion]].filter(Boolean);
    catIds = categories.filter((c) => slugs.includes(c.slug)).map((c) => c.id);
    if (!catIds.length) catIds = categories.filter((c) => c.slug === 'gift-items').map((c) => c.id);
  } else if (recipient) {
    const map: Record<string, string[]> = {
      him: ['gifts-for-him', 'wallets', 'mens-perfumes', 'mens-watches'],
      her: ['gifts-for-her', 'handbags', 'womens-perfumes', 'womens-watches', 'jewellery'],
      friends: ['gift-items', 'birthday-gifts'],
      family: ['home-lifestyle', 'gift-items'],
    };
    const slugs = map[recipient] ?? ['gift-items'];
    catIds = categories.filter((c) => slugs.includes(c.slug)).map((c) => c.id);
  }

  const [collections, budgets, result, bundles] = await Promise.all([
    getGiftCollections().catch(() => []),
    getStoreSetting<{ ranges: { label: string; min: number; max: number | null }[] }>('gift_budgets', { ranges: [] }).catch(() => ({ ranges: [] })),
    getProducts({ categoryIds: catIds, minPrice: min, maxPrice: max, limit: 12, sort: 'featured' }).catch(() => ({ products: [], total: 0 })),
    getProducts({ categoryIds: catIds, limit: 8, search: 'gift' }).catch(() => ({ products: [], total: 0 })),
  ]);

  const hasFilters = occasion || recipient || min != null || max != null;

  return (
    <div className="pb-8">
      <section className="bg-charcoal py-16 text-center text-ivory">
        <div className="container-page max-w-2xl">
          <Gift className="mx-auto h-10 w-10 text-gold" />
          <h1 className="mt-4 font-display text-4xl font-bold">Gift Finder</h1>
          <p className="mt-3 text-sm text-ivory/75">
            Tell us the occasion, the recipient and your budget — we will show you thoughtful
            picks from our shelves.
          </p>
        </div>
      </section>

      <div className="container-page py-10">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Gift Finder' }]} />

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <FilterGroup
            title="Occasion"
            options={OCCASIONS.map((o) => ({
              label: o.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
              href: occasion === o ? undefined : `/gifts?occasion=${o}`,
            }))}
          />
          <FilterGroup
            title="Recipient"
            options={RECIPIENTS.map((r) => ({
              label: `Gifts for ${r.replace(/\b\w/g, (c) => c.toUpperCase())}`,
              href: recipient === r ? undefined : `/gifts?recipient=${r}`,
            }))}
          />
          <FilterGroup
            title="Budget"
            options={budgets.ranges.map((r) => ({
              label: r.label,
              href: `/gifts?min=${r.min}${r.max ? `&max=${r.max}` : ''}`,
            }))}
          />
        </div>

        {hasFilters && (
          <div className="mt-4 flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">{result.total} gifts found</span>
            <Link href="/gifts" className="font-medium text-gold hover:underline">Clear selection</Link>
          </div>
        )}

        <section className="mt-10">
          <h2 className="section-title">{hasFilters ? 'Matching Gifts' : 'All Gifts'}</h2>
          <div className="mt-6">
            <ProductGrid products={result.products} />
          </div>
        </section>

        {bundles.products.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">Gift Boxes & Bundles</h2>
            <ProductCarousel ariaLabel="Gift bundles">
              {bundles.products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </ProductCarousel>
          </section>
        )}

        {collections.length > 0 && (
          <section className="mt-16">
            <h2 className="section-title mb-6">Curated Collections</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {collections.map((g) => (
                <Link key={g.id} href={g.cta_url || '/gifts'} className="group rounded-lg border bg-white p-5 transition-all hover:border-gold hover:shadow-md">
                  <h3 className="font-display text-base font-semibold">{g.title}</h3>
                  {g.subtitle && <p className="mt-1 text-xs text-muted-foreground">{g.subtitle}</p>}
                  <span className="mt-3 inline-block text-xs font-semibold text-gold">Explore →</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-16 rounded-xl bg-ivory p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold">Need Help Choosing?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Subscribe for gifting ideas, or reach us on WhatsApp for personalised recommendations.
          </p>
          <div className="mx-auto mt-6 max-w-sm">
            <NewsletterForm />
          </div>
        </section>
      </div>
    </div>
  );
}

function FilterGroup({ title, options }: { title: string; options: { label: string; href?: string }[] }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) =>
          o.href ? (
            <Link
              key={o.label}
              href={o.href}
              className="rounded-full border border-gold/40 px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-gold"
            >
              {o.label}
            </Link>
          ) : (
            <span key={o.label} className="rounded-full bg-gold px-3.5 py-1.5 text-xs font-semibold text-charcoal">
              {o.label}
            </span>
          )
        )}
      </div>
    </div>
  );
}
