'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const MARQUEE_ITEMS = [
  { src: 'https://images.pexels.com/photos/30618765/pexels-photo-30618765.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Signature perfume bottle', href: '/category/perfumes' },
  { src: 'https://images.pexels.com/photos/28135838/pexels-photo-28135838.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Luxury gold wristwatch', href: '/category/watches' },
  { src: 'https://images.pexels.com/photos/25533521/pexels-photo-25533521.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Matte lipstick set', href: '/category/beauty-cosmetics' },
  { src: 'https://images.pexels.com/photos/7093769/pexels-photo-7093769.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Gold hoop earrings', href: '/category/jewellery' },
  { src: 'https://images.pexels.com/photos/4452375/pexels-photo-4452375.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Leather bifold wallet', href: '/category/wallets' },
  { src: 'https://images.pexels.com/photos/32677205/pexels-photo-32677205.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Aviator sunglasses', href: '/category/sunglasses' },
  { src: 'https://images.pexels.com/photos/3631685/pexels-photo-3631685.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Wrapped gift box', href: '/gifts' },
  { src: 'https://images.pexels.com/photos/278664/pexels-photo-278664.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Scented candles', href: '/category/home-lifestyle' },
  { src: 'https://images.pexels.com/photos/4173383/pexels-photo-4173383.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Vitamin C serum', href: '/category/skincare' },
  { src: 'https://images.pexels.com/photos/3808229/pexels-photo-3808229.jpeg?auto=compress&cs=tinysrgb&w=600', alt: 'Quilted handbag', href: '/category/handbags' },
];

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <div className="flex w-max shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6" aria-hidden={hidden || undefined}>
      {MARQUEE_ITEMS.map((item, i) => (
        <Link
          key={`${item.href}-${i}`}
          href={item.href}
          tabIndex={hidden ? -1 : 0}
          className="group relative block h-40 w-40 shrink-0 overflow-hidden rounded-full border border-ivory/15 sm:h-48 sm:w-48 lg:h-56 lg:w-56"
        >
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="(max-width: 640px) 40vw, (max-width: 1024px) 30vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <span className="absolute inset-0 bg-charcoal/0 transition-colors duration-300 group-hover:bg-charcoal/30" />
          <span className="absolute inset-x-0 bottom-3 text-center text-[10px] font-semibold uppercase tracking-wider text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:text-xs">
            Shop Now
          </span>
        </Link>
      ))}
    </div>
  );
}

export function ImageMarquee() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return (
    <section
      className="group overflow-hidden bg-charcoal py-12 text-ivory sm:py-16"
      aria-label="Browse our collections"
    >
      <div className="container-page mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Explore the Store</p>
        <h2 className="section-title mt-2 !text-ivory">A Glimpse of What We Offer</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ivory/70">
          Tap any image to jump straight into a collection.
        </p>
      </div>
      <div className={reduced ? 'overflow-x-auto' : ''}>
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
          <Track />
          <Track hidden />
        </div>
      </div>
    </section>
  );
}
