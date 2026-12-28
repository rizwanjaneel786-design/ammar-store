export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  category_id: string | null;
  brand_id: string | null;
  price: number;
  compare_at_price: number | null;
  stock: number;
  image_url: string | null;
  specs: Record<string, string>;
  is_active: boolean;
  is_featured: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  rating_avg: number;
  rating_count: number;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, 'id' | 'name' | 'slug'> | null;
  brands?: Pick<Brand, 'id' | 'name' | 'slug'> | null;
  product_images?: ProductImage[];
  product_variants?: ProductVariant[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  variant_name: string;
  variant_value: string;
  price_adjustment: number;
  stock: number;
}

export interface CartItem {
  product_id: string;
  name: string;
  slug: string;
  image_url: string | null;
  unit_price: number;
  quantity: number;
  variant_name: string | null;
  stock: number;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_url: string | null;
  image_url: string;
  mobile_image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface PromoSection {
  id: string;
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_url: string | null;
  image_url: string;
  section_key: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface GiftCollection {
  id: string;
  title: string;
  subtitle: string | null;
  occasion: string | null;
  recipient: string | null;
  budget_min: number | null;
  budget_max: number | null;
  image_url: string | null;
  cta_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Review {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  comment: string;
  status: string;
  is_sample: boolean;
  created_at: string;
}

export interface Testimonial {
  id: string;
  author_name: string;
  location: string | null;
  rating: number;
  comment: string;
  is_approved: boolean;
  is_sample: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_uses: number | null;
  times_used: number;
  is_active: boolean;
  expires_at: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  guest_session_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  city: string;
  address: string;
  postal_code: string | null;
  notes: string | null;
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  total_amount: number;
  coupon_code: string | null;
  payment_method: 'cod' | 'bank_transfer';
  payment_status: 'unpaid' | 'paid' | 'refunded';
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  product_image: string | null;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
}

export interface AppUser {
  id: string;
  email: string;
  created_at: string;
  is_admin: boolean;
  order_count: number;
  total_spent: number;
}

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
