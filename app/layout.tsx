import './globals.css';
import type { Metadata } from 'next';
import { Inter, Playfair_Display, Manrope } from 'next/font/google';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { CartDrawer } from '@/components/cart/cart-drawer';
import { Toaster } from '@/components/ui/toaster';
import { getCategories, getStoreSetting } from '@/lib/queries';
import { SITE_URL } from '@/lib/site';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });
const manrope = Manrope({ subsets: ['latin'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Ammar Store — Premium Perfumes, Watches, Beauty & Gifts in Pakistan',
    template: '%s | Ammar Store',
  },
  description:
    'Ammar Store is Pakistan\'s premium multi-category online store for perfumes, watches, beauty & cosmetics, jewellery, accessories and thoughtfully curated gifts with cash on delivery.',
  keywords: [
    'buy perfumes online in Pakistan', 'watches online in Pakistan',
    'cosmetics online in Pakistan', 'gift shop in Pakistan',
    'birthday gifts Pakistan', 'anniversary gifts', 'gifts for him', 'gifts for her',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Ammar Store',
    title: 'Ammar Store — Premium Perfumes, Watches, Beauty & Gifts',
    description: 'Discover perfumes, watches, beauty essentials and thoughtful gifts at Ammar Store.',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [categories, announcement] = await Promise.all([
    getCategories().catch(() => []),
    getStoreSetting<{ messages: string[] }>('announcement', { messages: ['Special Offers Available'] }).catch(
      () => ({ messages: ['Special Offers Available'] })
    ),
  ]);

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${manrope.variable}`}>
      <body className="font-body">
        <a href="#main" className="skip-link">Skip to content</a>
        <Header categories={categories} announcement={announcement} />
        <main id="main">{children}</main>
        <Footer categories={categories} />
        <CartDrawer />
        <Toaster />
      </body>
    </html>
  );
}
