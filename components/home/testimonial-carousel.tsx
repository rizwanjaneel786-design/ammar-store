'use client';

import { Star, Quote } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import type { Testimonial } from '@/lib/types';

export function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [emblaRef] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps', loop: false });

  return (
    <div className="container-page">
      <div ref={emblaRef} className="overflow-hidden" role="region" aria-label="Customer testimonials">
        <div className="-ml-4 flex">
          {testimonials.map((t) => (
            <div key={t.id} className="min-w-0 shrink-0 grow-0 basis-full pl-4 sm:basis-1/2 lg:basis-1/3">
              <figure className="flex h-full flex-col rounded-lg border bg-white p-6">
                <Quote className="h-6 w-6 text-gold" />
                <div className="mt-3 flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < t.rating ? 'fill-gold text-gold' : 'text-gray-300'}`} />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {t.comment}
                </blockquote>
                <figcaption className="mt-4 border-t pt-3">
                  <p className="text-sm font-semibold">{t.author_name}</p>
                  {t.location && <p className="text-xs text-muted-foreground">{t.location}</p>}
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
