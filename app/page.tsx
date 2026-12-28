import Link from 'next/link';
import {
  Gift, Headphones, ShieldCheck, Truck,
} from 'lucide-react';
import { getCategories, getPromoSections, getGiftCollections, getTestimonials, getStoreSetting } from '@/lib/queries';
import { HeroSlider } from '@/components/home/hero-slider';
import { CategorySection } from '@/components/home/category-section';
import { ProductRail } from '@/components/home/product-rail';
import { ProductCarousel } from '@/components/home/product-carousel';
import { CollectionBanners } from '@/components/home/collection-banners';
import { GiftSection } from '@/components/home/gift-section';
import { TestimonialCarousel } from '@/components/home/testimonial-carousel';
import { NewsletterForm } from '@/components/home/newsletter-form';
import { ImageMarquee } from '@/components/home/image-marquee';
import { ProductCard } from '@/components/product/product-card';
import { getTrendingProducts, getBestsellers, getNewArrivals } from '@/lib/queries';
import { Section } from '@/components/home/section';
import type { Product } from '@/lib/types';

const BENEFITS = [
  { icon: ShieldCheck, title: 'Quality-Focused Shopping', desc: 'Carefully selected products across every category.' },
  { icon: Truck, title: 'Delivery Across Pakistan', desc: 'Convenient ordering with delivery to supported cities.' },
  { icon: Gift, title: 'Thoughtful Gifting', desc: 'Curated gifts and bundles for every occasion.' },
  { icon: Headphones, title: 'Customer Support', desc: 'We are here to help on WhatsApp, email and phone.' },
];

export default async function HomePage() {
  const [slides, categories, trending, bestsellers, newArrivals, promos, gifts, testimonials, budgets] =
    await Promise.all([
      getHeroSlidesSafe(),
      getCategories().catch(() => []),
      getTrendingProducts(10).catch(() => []),
      getBestsellers(10).catch(() => []),
      getNewArrivals(10).catch(() => []),
      getPromoSections().catch(() => []),
      getGiftCollections().catch(() => []),
      getTestimonials().catch(() => []),
      getStoreSetting('gift_budgets', { ranges: [] }).catch(() => ({ ranges: [] })),
    ]);

  return (
    <div className="flex flex-col gap-16 pb-4 lg:gap-20">
      <HeroSlider slides={slides} />

      <ImageMarquee />

      <Section title="Shop by Category" link={{ href: '/products', label: 'View All' }} subtitle="Explore our most-loved departments">
        <CategorySection categories={categories.filter((c) => !c.parent_id)} />
      </Section>

      <Section title="Trending Now" subtitle="What customers are loving this week">
        <ProductRail products={trending} />
      </Section>

      {promos.filter((p) => p.section_key === 'seasonal').slice(0, 1).map((promo) => (
        <PromoBanner key={promo.id} promo={promo} />
      ))}

      <Section title="Bestsellers" link={{ href: '/products?sort=bestselling', label: 'Shop Bestsellers' }} subtitle="Customer favourites, chosen again and again">
        <ProductRail products={bestsellers} />
      </Section>

      <CollectionBanners />

      <Section title="New Arrivals" link={{ href: '/products?sort=newest', label: 'See All New' }} subtitle="Fresh additions to the Ammar Store shelves">
        <ProductRail products={newArrivals} />
      </Section>

      {promos.filter((p) => p.section_key === 'bundles').slice(0, 1).map((promo) => (
        <PromoBanner key={promo.id} promo={promo} />
      ))}

      <GiftSection collections={gifts} budgets={budgets?.ranges ?? []} />

      <Section title="Why Shop With Us" subtitle="The Ammar Store promise">
        <div className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="rounded-lg border bg-white p-6 text-center transition-shadow hover:shadow-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-pale">
                <b.icon className="h-5 w-5 text-gold" />
              </div>
              <h3 className="mt-4 text-sm font-semibold">{b.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{b.desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {testimonials.length > 0 && (
        <Section title="What Our Customers Say" subtitle="Genuine feedback from Ammar Store shoppers">
          <TestimonialCarousel testimonials={testimonials} />
        </Section>
      )}

      <section className="bg-charcoal py-16 text-center text-ivory">
        <div className="container-page max-w-2xl">
          <h2 className="font-display text-3xl font-bold">Join the Ammar Store Community</h2>
          <p className="mt-3 text-sm text-ivory/70">
            Subscribe to hear about new arrivals, exclusive offers and gifting inspiration.
          </p>
          <div className="mx-auto mt-8 max-w-md">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}

import { getHeroSlides } from '@/lib/queries';

async function getHeroSlidesSafe() {
  try {
    return await getHeroSlides();
  } catch {
    return [];
  }
}

function PromoBanner({ promo }: { promo: { title: string; subtitle: string | null; cta_text: string | null; cta_url: string | null; image_url: string } }) {
  return (
    <div className="container-page">
      <Link href={promo.cta_url || '/products'} className="group relative block h-56 overflow-hidden rounded-xl sm:h-64 lg:h-72">
        <img src={promo.image_url} alt={promo.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 to-charcoal/20" />
        <div className="absolute inset-0 flex flex-col items-start justify-center p-8 text-ivory sm:p-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{promo.title}</h2>
          {promo.subtitle && <p className="mt-2 max-w-sm text-sm text-ivory/85">{promo.subtitle}</p>}
          {promo.cta_text && (
            <span className="mt-5 inline-flex items-center rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-charcoal">
              {promo.cta_text}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}
