'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselProps {
  children: React.ReactNode;
  ariaLabel: string;
  className?: string;
}

export function ProductCarousel({ children, ariaLabel, className = '' }: CarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    slidesToScroll: 1,
    containScroll: 'trimSnaps',
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  // Debounced scroll keeps drag/swipe smooth
  const scroll = (dir: 'prev' | 'next') => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      emblaApi?.scrollTo(dir === 'prev' ? emblaApi.selectedScrollSnap() - 1 : emblaApi.selectedScrollSnap() + 1);
    }, 40);
  };

  return (
    <div className={`relative ${className}`}>
      <div ref={emblaRef} className="overflow-hidden" role="region" aria-label={ariaLabel}>
        <div className="-ml-4 flex touch-pan-y">
          {Array.isArray(children)
            ? children.map((child, i) => (
                <div key={i} className="min-w-0 shrink-0 grow-0 basis-1/2 pl-4 sm:basis-1/3 lg:basis-1/4">
                  {child}
                </div>
              ))
            : children}
        </div>
      </div>
      {canPrev && (
        <button
          onClick={() => scroll('prev')}
          aria-label="Previous products"
          className="absolute -left-3 top-1/2 z-10 -translate-y-1/2 rounded-full border bg-white p-2 shadow-md transition-transform hover:scale-110 lg:-left-4"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}
      {canNext && (
        <button
          onClick={() => scroll('next')}
          aria-label="More products"
          className="absolute -right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border bg-white p-2 shadow-md transition-transform hover:scale-110 lg:-right-4"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
