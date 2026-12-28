import type { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/products`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/gifts`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/order-tracking`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/faqs`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/policies/shipping`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/policies/returns`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/policies/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/policies/terms`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  try {
    const [cats, prods] = await Promise.all([
      supabase.from('categories').select('slug, created_at').eq('is_active', true),
      supabase.from('products').select('slug, updated_at').eq('is_active', true),
    ]);
    const categoryPages: MetadataRoute.Sitemap = (cats.data ?? []).map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
    const productPages: MetadataRoute.Sitemap = (prods.data ?? []).map((p) => ({
      url: `${SITE_URL}/products/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
    return [...staticPages, ...categoryPages, ...productPages];
  } catch {
    return staticPages;
  }
}
