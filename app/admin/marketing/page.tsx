'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPKR, formatDate } from '@/lib/format';
import type { Coupon, Review, Testimonial } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Loader2, Check, X, Pencil } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';

export default function AdminMarketing() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [subscribers, setSubscribers] = useState<{ id: string; email: string; created_at: string }[]>([]);
  const [editing, setEditing] = useState<Partial<Coupon> | null>(null);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'coupons' | 'reviews' | 'testimonials' | 'subscribers'>('coupons');

  useEffect(() => {
    load();
  }, [tab]);

  async function load() {
    if (tab === 'coupons') {
      const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      setCoupons((data as Coupon[]) ?? []);
    } else if (tab === 'reviews') {
      const { data } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
      setReviews((data as Review[]) ?? []);
    } else if (tab === 'testimonials') {
      const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      setTestimonials((data as Testimonial[]) ?? []);
    } else {
      const { data } = await supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false });
      setSubscribers((data as typeof subscribers) ?? []);
    }
  }

  async function saveCoupon() {
    if (!editing?.code?.trim() || !editing?.discount_value) return;
    setSaving(true);
    const payload = {
      code: editing.code.trim().toUpperCase(),
      discount_type: editing.discount_type || 'percent',
      discount_value: Number(editing.discount_value),
      min_order_amount: Number(editing.min_order_amount) || 0,
      is_active: editing.is_active !== false,
      max_uses: editing.max_uses ? Number(editing.max_uses) : null,
    };
    const { error } = editing.id
      ? await supabase.from('coupons').update(payload).eq('id', editing.id)
      : await supabase.from('coupons').insert(payload);
    setSaving(false);
    if (!error) { setEditing(null); load(); }
  }

  async function deleteCoupon(id: string) {
    if (!confirm('Delete this coupon?')) return;
    await supabase.from('coupons').delete().eq('id', id);
    load();
  }

  async function moderateReview(id: string, status: string) {
    await supabase.from('reviews').update({ status }).eq('id', id);
    load();
  }

  async function toggleTestimonial(t: Testimonial) {
    await supabase.from('testimonials').update({ is_approved: !t.is_approved }).eq('id', t.id);
    load();
  }

  async function deleteTestimonial(id: string) {
    if (!confirm('Delete this testimonial?')) return;
    await supabase.from('testimonials').delete().eq('id', id);
    load();
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Marketing & Moderation</h1>
      <div className="mt-4 flex gap-2 overflow-x-auto">
        {([['coupons', 'Coupons'], ['reviews', 'Reviews'], ['testimonials', 'Testimonials'], ['subscribers', 'Subscribers']] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-md px-4 py-2 text-sm font-medium transition-colors ${tab === key ? 'bg-charcoal text-ivory' : 'border hover:bg-muted'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'coupons' && (
        <div className="mt-6">
          <div className="flex justify-end">
            <button onClick={() => setEditing({ code: '', discount_type: 'percent', is_active: true })} className="btn-gold !px-4 !py-2 text-sm">
              <Plus className="h-4 w-4" /> Add Coupon
            </button>
          </div>
          <div className="mt-4 overflow-x-auto rounded-lg border bg-white">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b bg-ivory text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="p-3 font-medium">Code</th><th className="p-3 font-medium">Discount</th>
                  <th className="p-3 font-medium">Min Order</th><th className="p-3 font-medium">Used</th>
                  <th className="p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 font-mono font-bold">{c.code}{!c.is_active && <span className="ml-2 text-xs text-muted-foreground">(inactive)</span>}</td>
                    <td className="p-3">{c.discount_type === 'percent' ? `${c.discount_value}%` : formatPKR(c.discount_value)}</td>
                    <td className="p-3">{formatPKR(c.min_order_amount)}</td>
                    <td className="p-3">{c.times_used}{c.max_uses ? `/${c.max_uses}` : ''}</td>
                    <td className="p-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => setEditing({ ...c })} aria-label={`Edit ${c.code}`} className="rounded border p-1.5 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                        <button onClick={() => deleteCoupon(c.id)} aria-label={`Delete ${c.code}`} className="rounded border p-1.5 text-destructive hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-sm text-muted-foreground">No coupons yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="mt-6 space-y-3">
          {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
          {reviews.map((r) => (
            <div key={r.id} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{r.author_name} <span className="font-normal text-gold">{'★'.repeat(r.rating)}</span>
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${r.status === 'approved' ? 'bg-green-100 text-green-800' : r.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{r.status}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDate(r.created_at)}{r.is_sample ? ' · sample' : ''}</p>
              </div>
              {r.status !== 'approved' && (
                <button onClick={() => moderateReview(r.id, 'approved')} className="rounded-md bg-green-100 p-2 text-green-800 hover:bg-green-200" aria-label="Approve review"><Check className="h-4 w-4" /></button>
              )}
              {r.status !== 'rejected' && (
                <button onClick={() => moderateReview(r.id, 'rejected')} className="rounded-md bg-red-100 p-2 text-red-800 hover:bg-red-200" aria-label="Reject review"><X className="h-4 w-4" /></button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'testimonials' && (
        <div className="mt-6 space-y-3">
          {testimonials.length === 0 && <p className="text-sm text-muted-foreground">No testimonials yet.</p>}
          {testimonials.map((t) => (
            <div key={t.id} className="flex items-start justify-between gap-3 rounded-lg border bg-white p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{t.author_name}, {t.location} <span className="text-gold">{'★'.repeat(t.rating)}</span></p>
                <p className="mt-1 text-sm text-muted-foreground">{t.comment}</p>
                <p className="mt-1 text-xs font-medium">
                  {t.is_approved ? <span className="text-green-700">Published</span> : <span className="text-amber-600">Hidden</span>}
                  {t.is_sample && <span className="ml-2 text-muted-foreground">sample</span>}
                </p>
              </div>
              <button onClick={() => toggleTestimonial(t)} className="shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted">
                {t.is_approved ? 'Unpublish' : 'Approve'}
              </button>
              <button onClick={() => deleteTestimonial(t.id)} aria-label="Delete testimonial" className="shrink-0 rounded-md border p-2 text-destructive hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      )}

      {tab === 'subscribers' && (
        <div className="mt-6 overflow-x-auto rounded-lg border bg-white">
          <table className="w-full min-w-[400px] text-sm">
            <thead>
              <tr className="border-b bg-ivory text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="p-3 font-medium">Email</th><th className="p-3 font-medium">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {subscribers.map((s) => (
                <tr key={s.id}><td className="p-3">{s.email}</td><td className="p-3 text-muted-foreground">{formatDate(s.created_at)}</td></tr>
              ))}
              {subscribers.length === 0 && <tr><td colSpan={2} className="p-6 text-center text-sm text-muted-foreground">No subscribers yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Coupon' : 'Add Coupon'}</DialogTitle>
            <DialogDescription>Coupons are applied at the cart and validated at checkout.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <F label="Code *">
                <Input value={editing.code || ''} onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} className="font-mono uppercase" />
              </F>
              <F label="Type">
                <select
                  value={editing.discount_type || 'percent'}
                  onChange={(e) => setEditing({ ...editing, discount_type: e.target.value as Coupon['discount_type'] })}
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="fixed">Fixed (PKR)</option>
                </select>
              </F>
              <F label="Discount Value *">
                <Input type="number" value={editing.discount_value ?? ''} onChange={(e) => setEditing({ ...editing, discount_value: +e.target.value })} />
              </F>
              <F label="Min Order (PKR)">
                <Input type="number" value={editing.min_order_amount ?? 0} onChange={(e) => setEditing({ ...editing, min_order_amount: +e.target.value })} />
              </F>
              <F label="Max Uses (blank = unlimited)">
                <Input type="number" value={editing.max_uses ?? ''} onChange={(e) => setEditing({ ...editing, max_uses: e.target.value ? +e.target.value : null })} />
              </F>
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input type="checkbox" checked={editing.is_active !== false} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                Active
              </label>
              <button onClick={saveCoupon} disabled={saving} className="btn-gold sm:col-span-2">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Coupon'}</button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs font-medium">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
