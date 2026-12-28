import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

const COLLECTIONS = [
  {
    title: 'Premium Perfumes',
    desc: 'Signature scents for every occasion',
    href: '/category/perfumes',
    image: 'https://images.pexels.com/photos/264950/pexels-photo-264950.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Watches Collection',
    desc: 'Timeless pieces, modern design',
    href: '/category/watches',
    image: 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Beauty Essentials',
    desc: 'Makeup and skincare you will love',
    href: '/category/beauty-cosmetics',
    image: 'https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Special Gift Boxes',
    desc: 'Wrapped, packed and ready to delight',
    href: '/gifts',
    image: 'https://images.pexels.com/photos/821649/pexels-photo-821649.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  {
    title: 'Accessories Collection',
    desc: 'Bags, wallets, sunglasses and more',
    href: '/category/fashion-accessories',
    image: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
];

export function CollectionBanners() {
  return (
    <section>
      <div className="container-page mb-8">
        <h2 className="section-title">Featured Collections</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">Handpicked departments worth exploring</p>
      </div>
      <div className="container-page grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COLLECTIONS.map((c, i) => (
          <Link
            key={c.title}
            href={c.href}
            className={`group relative overflow-hidden rounded-xl ${i === 0 ? 'sm:col-span-2 sm:row-span-1' : ''}`}
          >
            <div className={`relative ${i === 0 ? 'h-64 sm:h-80' : 'h-64'}`}>
              <Image
                src={c.image}
                alt={c.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6">
              <h3 className="font-display text-xl font-semibold text-ivory">{c.title}</h3>
              <p className="mt-1 text-sm text-ivory/80">{c.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold">
                Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
