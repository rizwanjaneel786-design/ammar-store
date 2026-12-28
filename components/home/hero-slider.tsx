'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroSlide } from '@/lib/types';

interface HeroSliderProps {
  slides: HeroSlide[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 30 });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (emblaApi) setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (!emblaApi || paused || slides.length < 2) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;
    const id = setInterval(() => emblaApi.scrollNext(), 6000);
    return () => clearInterval(id);
  }, [emblaApi, paused, slides.length]);

  if (!slides.length) return null;

  return (
    <section
      className="relative bg-charcoal"
      aria-label="Featured collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {slides.map((slide, i) => (
            <div key={slide.id} className="relative min-w-0 shrink-0 grow-0 basis-full" aria-hidden={selected !== i}>
              <div className="relative h-[420px] w-full sm:h-[480px] lg:h-[560px]">
                <Image
                  src={slide.image_url}
                  alt={slide.title}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-charcoal/80 via-charcoal/50 to-transparent" />
              </div>
              <div className="absolute inset-0 flex items-center">
                <div className="container-page">
                  <div className="max-w-xl text-ivory">
                    <h2 className="animate-fade-up font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                      {slide.title}
                    </h2>
                    {slide.subtitle && (
                      <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/90 sm:text-base">
                        {slide.subtitle}
                      </p>
                    )}
                    {slide.cta_text && slide.cta_url && (
                      <Link href={slide.cta_url} className="btn-gold mt-8">
                        {slide.cta_text}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 hidden -translate-y-1/2 rounded-full border border-ivory/30 bg-charcoal/40 p-3 text-ivory backdrop-blur transition-all hover:bg-charcoal/60 lg:block"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-full border border-ivory/30 bg-charcoal/40 p-3 text-ivory backdrop-blur transition-all hover:bg-charcoal/60 lg:block"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => emblaApi?.scrollTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === selected ? 'w-8 bg-gold' : 'w-2 bg-ivory/50 hover:bg-ivory/80'}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
