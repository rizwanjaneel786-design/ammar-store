import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Twitter } from 'lucide-react';
import type { Category } from '@/lib/types';
import { NewsletterForm } from '@/components/home/newsletter-form';

interface FooterProps {
  categories: Category[];
}

const CUSTOMER_LINKS = [
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQs', href: '/faqs' },
  { label: 'Shipping Policy', href: '/policies/shipping' },
  { label: 'Return Policy', href: '/policies/returns' },
  { label: 'Privacy Policy', href: '/policies/privacy' },
  { label: 'Terms and Conditions', href: '/policies/terms' },
];

export function Footer({ categories }: FooterProps) {
  const topCategories = categories.filter((c) => !c.parent_id).slice(0, 6);

  return (
    <footer className="mt-20 bg-charcoal text-ivory">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <span className="font-display text-xl font-bold tracking-[0.2em]">
              AMMAR<span className="text-gold"> STORE</span>
            </span>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
              Your premium multi-category destination for perfumes, watches, beauty
              essentials, accessories and thoughtfully curated gifts — serving customers
              across Pakistan.
            </p>
            <div className="mt-6 space-y-2 text-sm text-ivory/70">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-gold" /> hello@ammarstore.pk</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-gold" /> +92 300 0000000</p>
              <p className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-gold" /> WhatsApp: +92 300 0000000</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" /> Pakistan</p>
            </div>
            <div className="mt-6 flex gap-3">
              <a href="#" aria-label="Instagram" className="rounded-full border border-ivory/20 p-2 transition-colors hover:border-gold hover:text-gold">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="#" aria-label="Facebook" className="rounded-full border border-ivory/20 p-2 transition-colors hover:border-gold hover:text-gold">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="#" aria-label="Twitter" className="rounded-full border border-ivory/20 p-2 transition-colors hover:border-gold hover:text-gold">
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          <nav aria-label="Shop categories">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold">Shop</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/products" className="text-ivory/70 transition-colors hover:text-gold">All Products</Link></li>
              {topCategories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="text-ivory/70 transition-colors hover:text-gold">{c.name}</Link>
                </li>
              ))}
              <li><Link href="/gifts" className="text-ivory/70 transition-colors hover:text-gold">Gift Finder</Link></li>
            </ul>
          </nav>

          <nav aria-label="Customer service">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold">Customer Service</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CUSTOMER_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ivory/70 transition-colors hover:text-gold">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gold">Newsletter</h3>
            <p className="mt-4 text-sm text-ivory/70">Subscribe for offers, new arrivals and gifting ideas.</p>
            <NewsletterForm variant="footer" />
            <p className="mt-6 text-xs text-ivory/50">
              We accept Cash on Delivery and Bank Transfer. Card payments coming soon.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-ivory/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Ammar Store. All rights reserved.</p>
          <p>Cash on Delivery · Bank Transfer · Secure Checkout</p>
        </div>
      </div>
    </footer>
  );
}
