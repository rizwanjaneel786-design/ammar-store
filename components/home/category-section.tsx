import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { Category } from '@/lib/types';

export function CategorySection({ categories }: { categories: Category[] }) {
  return (
    <div className="container-page grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/category/${cat.slug}`}
          className="group relative overflow-hidden rounded-lg bg-beige"
        >
          <div className="relative aspect-[4/5]">
            <Image
              src={cat.image_url || '/placeholder.svg'}
              alt={cat.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/10 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="font-display text-base font-semibold text-ivory sm:text-lg">{cat.name}</h3>
            {cat.description && (
              <p className="mt-0.5 line-clamp-1 text-xs text-ivory/70">{cat.description}</p>
            )}
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-gold opacity-0 transition-all group-hover:opacity-100">
              Shop Now <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
