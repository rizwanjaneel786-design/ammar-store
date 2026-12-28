import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { GiftCollection } from '@/lib/types';

interface GiftSectionProps {
  collections: GiftCollection[];
  budgets: { label: string; min: number; max: number | null }[];
}

export function GiftSection({ collections, budgets }: GiftSectionProps) {
  return (
    <section className="bg-ivory py-16">
      <div className="container-page">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">The Gift Studio</p>
          <h2 className="section-title mt-2">Make Every Moment Memorable</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Thoughtfully curated gifts for birthdays, anniversaries, weddings and every
            celebration in between. Find the perfect present by occasion, recipient or budget.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {collections.slice(0, 7).map((g) => (
            <Link
              key={g.id}
              href={g.cta_url || '/gifts'}
              className="group relative overflow-hidden rounded-lg"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={g.image_url || '/placeholder.svg'}
                  alt={g.title}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-charcoal/35 transition-colors group-hover:bg-charcoal/50" />
              </div>
              <div className="absolute inset-0 flex flex-col items-center justify-center p-3 text-center">
                <h3 className="font-display text-sm font-semibold text-ivory sm:text-base">{g.title}</h3>
                {g.subtitle && <p className="mt-1 hidden text-xs text-ivory/80 sm:block">{g.subtitle}</p>}
              </div>
            </Link>
          ))}
          <Link
            href="/gifts"
            className="group flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gold/50 bg-white/50 p-4 text-center transition-colors hover:border-gold hover:bg-gold/5"
          >
            <span className="font-display text-sm font-semibold text-charcoal">Not sure where to start?</span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-gold">
              Use Gift Finder <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>

        {budgets.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Shop by budget:</span>
            {budgets.map((b) => (
              <Link
                key={b.label}
                href={`/gifts?min=${b.min}${b.max ? `&max=${b.max}` : ''}`}
                className="rounded-full border border-gold/40 bg-white px-4 py-1.5 text-xs font-medium text-charcoal transition-colors hover:bg-gold hover:text-charcoal"
              >
                {b.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
