'use client';

import { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPKR, formatDate } from '@/lib/format';
import type { Product, Review } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

interface ProductTabsProps {
  product: Product;
  reviews: Review[];
}

export function ProductTabs({ product, reviews }: ProductTabsProps) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ author_name: '', rating: 5, comment: '' });
  const [sending, setSending] = useState(false);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    await supabase.from('reviews').insert({
      product_id: product.id,
      author_name: form.author_name.trim().slice(0, 80),
      rating: form.rating,
      comment: form.comment.trim().slice(0, 1000),
      status: 'pending',
    });
    setSending(false);
    setSubmitted(true);
  }

  const specs = Object.entries(product.specs || {});

  return (
    <Tabs defaultValue="description" className="mt-14">
      <TabsList className="w-full justify-start overflow-x-auto rounded-none border-b bg-transparent p-0">
        <TabsTrigger value="description" className="rounded-none px-5 data-[state=active]:border-b-2 data-[state=active]:border-gold">
          Description
        </TabsTrigger>
        <TabsTrigger value="specs" className="rounded-none px-5 data-[state=active]:border-b-2 data-[state=active]:border-gold">
          Specifications
        </TabsTrigger>
        <TabsTrigger value="reviews" className="rounded-none px-5 data-[state=active]:border-b-2 data-[state=active]:border-gold">
          Reviews ({reviews.length})
        </TabsTrigger>
        <TabsTrigger value="shipping" className="rounded-none px-5 data-[state=active]:border-b-2 data-[state=active]:border-gold">
          Delivery & Returns
        </TabsTrigger>
      </TabsList>

      <TabsContent value="description" className="prose-sm mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        <p className="whitespace-pre-line">{product.description || 'No description available.'}</p>
      </TabsContent>

      <TabsContent value="specs" className="mt-6">
        {specs.length > 0 ? (
          <dl className="max-w-2xl divide-y rounded-lg border">
            {specs.map(([key, value]) => (
              <div key={key} className="grid grid-cols-[180px_1fr] gap-4 px-4 py-2.5 text-sm">
                <dt className="font-medium capitalize">{key.replace(/_/g, ' ')}</dt>
                <dd className="text-muted-foreground">{String(value)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">No specifications listed for this product.</p>
        )}
      </TabsContent>

      <TabsContent value="reviews" className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          {reviews.length === 0 && (
            <p className="text-sm text-muted-foreground">No reviews yet. Be the first to share your experience.</p>
          )}
          {reviews.map((r) => (
            <figure key={r.id} className="rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-gold text-gold' : 'text-gray-300'}`} />
                  ))}
                </div>
                <time className="text-xs text-muted-foreground">{formatDate(r.created_at)}</time>
              </div>
              <blockquote className="mt-2 text-sm text-muted-foreground">{r.comment}</blockquote>
              <figcaption className="mt-2 text-xs font-semibold">— {r.author_name}</figcaption>
            </figure>
          ))}
        </div>

        <div className="rounded-lg bg-ivory p-5">
          <h3 className="text-sm font-bold">Write a Review</h3>
          {submitted ? (
            <p className="mt-3 text-sm text-green-700">
              Thank you! Your review has been submitted and will appear once approved by our team.
            </p>
          ) : (
            <form onSubmit={submitReview} className="mt-4 space-y-3">
              <Input
                required
                value={form.author_name}
                onChange={(e) => setForm({ ...form, author_name: e.target.value })}
                placeholder="Your name"
                maxLength={80}
              />
              <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={form.rating === n}
                    onClick={() => setForm({ ...form, rating: n })}
                    className="p-0.5"
                  >
                    <Star className={`h-5 w-5 ${n <= form.rating ? 'fill-gold text-gold' : 'text-gray-300'}`} />
                  </button>
                ))}
              </div>
              <Textarea
                required
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                placeholder="Share your experience with this product..."
                maxLength={1000}
                rows={4}
              />
              <button type="submit" disabled={sending} className="btn-dark w-full !py-2.5 text-sm">
                <Send className="h-4 w-4" /> Submit Review
              </button>
              <p className="text-xs text-muted-foreground">Reviews are moderated before publishing.</p>
            </form>
          )}
        </div>
      </TabsContent>

      <TabsContent value="shipping" className="mt-6 max-w-2xl space-y-3 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong className="text-charcoal">Delivery:</strong> Orders are delivered to supported cities across
          Pakistan. Cash on Delivery is available. Free delivery on orders above {formatPKR(5000)}.
        </p>
        <p>
          <strong className="text-charcoal">Returns:</strong> Unused products in original packaging can be
          returned within 7 days of delivery. Contact our support team to arrange a return.
        </p>
      </TabsContent>
    </Tabs>
  );
}
