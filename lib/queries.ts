import { supabase } from '@/lib/supabase';
import type { Category, Product, Brand } from '@/lib/types';

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export interface ProductQuery {
  categoryIds?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: 'featured' | 'newest' | 'bestselling' | 'price_asc' | 'price_desc';
  onSale?: boolean;
  inStock?: boolean;
  limit?: number;
  page?: number;
  excludeIds?: string[];
}

export async function getProducts(q: ProductQuery = {}): Promise<{ products: Product[]; total: number }> {
  let query = supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug)', { count: 'exact' })
    .eq('is_active', true);

  if (q.categoryIds?.length) query = query.in('category_id', q.categoryIds);
  if (q.brands?.length) query = query.in('brand_id', q.brands);
  if (q.minPrice != null) query = query.gte('price', q.minPrice);
  if (q.maxPrice != null) query = query.lte('price', q.maxPrice);
  if (q.search) {
    query = query.or(`name.ilike.%${q.search}%,description.ilike.%${q.search}%`);
  }
  if (q.onSale) query = query.not('compare_at_price', 'is', null);
  if (q.inStock) query = query.gt('stock', 0);
  if (q.excludeIds?.length) query = query.not('id', 'in', q.excludeIds);

  switch (q.sort) {
    case 'newest':
      query = query.order('created_at', { ascending: false });
      break;
    case 'bestselling':
      query = query.order('rating_count', { ascending: false });
      break;
    case 'price_asc':
      query = query.order('price', { ascending: true });
      break;
    case 'price_desc':
      query = query.order('price', { ascending: false });
      break;
    default:
      query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
  }

  const page = q.page ?? 1;
  const limit = q.limit ?? 12;
  query = query.range((page - 1) * limit, page * limit - 1);

  const { data, error, count } = await query;
  if (error) throw error;
  return { products: (data as Product[]) ?? [], total: count ?? 0 };
}

export async function getBrandsSafe(): Promise<Brand[]> {
  const { data, error } = await supabase.from('brands').select('*').order('name');
  if (error) return [];
  return data ?? [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug), product_images(id, image_url, alt_text, sort_order), product_variants(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (error) throw error;
  return (data as Product) ?? null;
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug)')
    .in('id', ids)
    .eq('is_active', true);
  if (error) throw error;
  return (data as Product[]) ?? [];
}

export async function getTrendingProducts(limit = 8): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug)')
    .eq('is_active', true)
    .eq('is_trending', true)
    .limit(limit);
  if (error) throw error;
  return (data as Product[]) ?? [];
}

export async function getBestsellers(limit = 8): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug)')
    .eq('is_active', true)
    .eq('is_bestseller', true)
    .limit(limit);
  if (error) throw error;
  return (data as Product[]) ?? [];
}

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug)')
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data as Product[]) ?? [];
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*, categories(id, name, slug), brands(id, name, slug)')
    .eq('is_active', true)
    .eq('is_featured', true)
    .limit(limit);
  if (error) throw error;
  return (data as Product[]) ?? [];
}

export async function getProductReviews(productId: string) {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', productId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getHeroSlides() {
  const { data, error } = await supabase
    .from('hero_slides')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function getPromoSections(key?: string) {
  let query = supabase
    .from('promo_sections')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (key) query = query.eq('section_key', key);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getGiftCollections() {
  const { data, error } = await supabase
    .from('gift_collections')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return data ?? [];
}

export async function getTestimonials() {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getStoreSetting<T>(key: string, fallback: T): Promise<T> {
  const { data, error } = await supabase
    .from('store_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle();
  if (error || !data) return fallback;
  return (data.value as T) ?? fallback;
}
