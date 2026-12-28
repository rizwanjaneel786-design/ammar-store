'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPKR } from '@/lib/format';
import { slugify } from '@/lib/format';
import type { Category, Brand, Product, ProductImage } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Loader2, Search } from 'lucide-react';

const EMPTY: Partial<Product> = {
  name: '', slug: '', sku: '', description: '', price: 0, compare_at_price: null,
  stock: 0, image_url: '', is_active: true, is_featured: false, is_trending: false,
  is_bestseller: false, is_sample: false,
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [p, c, b] = await Promise.all([
      supabase.from('products').select('*, categories(name), brands(name)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('brands').select('*').order('name'),
    ]);
    setProducts((p.data as Product[]) ?? []);
    setCategories((c.data as Category[]) ?? []);
    setBrands((b.data as Brand[]) ?? []);
  }

  async function openEdit(p: Product) {
    setEditing({ ...p });
    const { data } = await supabase.from('product_images').select('*').eq('product_id', p.id).order('sort_order');
    setImages(((data as ProductImage[]) ?? []).map((i) => i.image_url));
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError('Product name is required.');
      return;
    }
    setSaving(true);
    setError('');
    const slug = editing.slug?.trim() || slugify(editing.name);
    const payload = {
      ...editing,
      slug,
      price: Number(editing.price) || 0,
      compare_at_price: editing.compare_at_price ? Number(editing.compare_at_price) : null,
      stock: Number(editing.stock) || 0,
      category_id: editing.category_id || null,
      brand_id: editing.brand_id || null,
      image_url: editing.image_url || images[0] || null,
    };
    let productId = editing.id;
    if (productId) {
      const { error: e } = await supabase.from('products').update(payload).eq('id', productId);
      if (e) { setError(e.message); setSaving(false); return; }
    } else {
      const { data, error: e } = await supabase.from('products').insert(payload).select('id').single();
      if (e) { setError(e.message); setSaving(false); return; }
      productId = (data as { id: string }).id;
    }
    await supabase.from('product_images').delete().eq('product_id', productId);
    if (images.length) {
      await supabase.from('product_images').insert(
        images.map((url, i) => ({ product_id: productId, image_url: url, alt_text: editing.name, sort_order: i }))
      );
    }
    setSaving(false);
    setEditing(null);
    setImages([]);
    load();
  }

  async function remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    await supabase.from('products').delete().eq('id', p.id);
    load();
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Products</h1>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="w-56 pl-9" />
          </div>
          <button onClick={() => { setEditing({ ...EMPTY }); setImages([]); }} className="btn-gold !px-4 !py-2 text-sm">
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b bg-ivory text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="p-3 font-medium">Product</th>
              <th className="p-3 font-medium">Price</th>
              <th className="p-3 font-medium">Stock</th>
              <th className="p-3 font-medium">Category</th>
              <th className="p-3 font-medium">Flags</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="p-3">
                  <p className="font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.sku || '—'}{p.is_sample ? ' · sample' : ''}</p>
                </td>
                <td className="p-3">{formatPKR(p.price)}</td>
                <td className="p-3">{p.stock <= 5 ? <span className="font-bold text-amber-600">{p.stock}</span> : p.stock}</td>
                <td className="p-3 text-xs">{p.categories?.name || '—'}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {p.is_bestseller && <Flag>Best</Flag>}
                    {p.is_trending && <Flag>Trend</Flag>}
                    {p.is_featured && <Flag>Feat</Flag>}
                    {!p.is_active && <Flag>Hidden</Flag>}
                  </div>
                </td>
                <td className="p-3">
                  <div className="flex gap-1.5">
                    <button onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`} className="rounded border p-1.5 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                    <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="rounded border p-1.5 text-destructive hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Product' : 'Add Product'}</DialogTitle>
            <DialogDescription>Fill in the product details below.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name *" className="sm:col-span-2">
                <Input value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) })} />
              </Field>
              <Field label="Slug (URL)">
                <Input value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} placeholder="auto-generated" />
              </Field>
              <Field label="SKU">
                <Input value={editing.sku || ''} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3} />
              </Field>
              <Field label="Price (PKR) *">
                <Input type="number" value={editing.price ?? 0} onChange={(e) => setEditing({ ...editing, price: +e.target.value })} />
              </Field>
              <Field label="Compare-at Price (for sale)">
                <Input type="number" value={editing.compare_at_price ?? ''} onChange={(e) => setEditing({ ...editing, compare_at_price: e.target.value ? +e.target.value : null })} />
              </Field>
              <Field label="Stock">
                <Input type="number" value={editing.stock ?? 0} onChange={(e) => setEditing({ ...editing, stock: +e.target.value })} />
              </Field>
              <Field label="Brand">
                <Select value={editing.brand_id || 'none'} onValueChange={(v) => setEditing({ ...editing, brand_id: v === 'none' ? null : v })}>
                  <SelectTrigger><SelectValue placeholder="Select brand" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No brand</SelectItem>
                    {brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Category" className="sm:col-span-2">
                <Select value={editing.category_id || 'none'} onValueChange={(v) => setEditing({ ...editing, category_id: v === 'none' ? null : v })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No category</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.parent_id ? `— ${c.name}` : c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Main Image URL" className="sm:col-span-2">
                <Input value={editing.image_url || ''} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="https://..." />
              </Field>
              <Field label="Additional Image URLs (one per line)" className="sm:col-span-2">
                <Textarea
                  value={images.join('\n')}
                  onChange={(e) => setImages(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
                  rows={3}
                  placeholder="https://...&#10;https://..."
                />
              </Field>
              <div className="flex flex-wrap gap-5 sm:col-span-2">
                {([
                  ['is_active', 'Active (visible in store)'],
                  ['is_featured', 'Featured'],
                  ['is_trending', 'Trending'],
                  ['is_bestseller', 'Bestseller'],
                ] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={!!editing[key]}
                      onCheckedChange={(v) => setEditing({ ...editing, [key]: v === true })}
                    />
                    {label}
                  </label>
                ))}
              </div>
              {error && <p className="text-xs text-destructive sm:col-span-2">{error}</p>}
              <div className="flex gap-2 sm:col-span-2">
                <button onClick={save} disabled={saving} className="btn-gold flex-1">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Product'}
                </button>
                <button onClick={() => setEditing(null)} className="btn-outline !py-2.5">Cancel</button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="text-xs font-medium">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function Flag({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-gold-pale px-1.5 py-0.5 text-[10px] font-bold text-charcoal">{children}</span>;
}
