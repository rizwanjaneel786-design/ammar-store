'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { slugify } from '@/lib/format';
import type { Category } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await supabase.from('categories').select('*').order('sort_order');
    setCategories((data as Category[]) ?? []);
  }

  async function save() {
    if (!editing?.name?.trim()) {
      setError('Category name is required.');
      return;
    }
    setSaving(true);
    setError('');
    const payload = {
      name: editing.name.trim(),
      slug: editing.slug?.trim() || slugify(editing.name),
      description: editing.description || null,
      image_url: editing.image_url || null,
      parent_id: editing.parent_id || null,
      sort_order: Number(editing.sort_order) || 0,
      is_active: editing.is_active !== false,
    };
    const { error: e } = editing.id
      ? await supabase.from('categories').update(payload).eq('id', editing.id)
      : await supabase.from('categories').insert(payload);
    setSaving(false);
    if (e) { setError(e.message); return; }
    setEditing(null);
    load();
  }

  async function remove(c: Category) {
    const children = categories.filter((x) => x.parent_id === c.id).length;
    const msg = children
      ? `"${c.name}" has ${children} subcategory(ies). They will be detached (not deleted). Delete "${c.name}"?`
      : `Delete "${c.name}"? This cannot be undone.`;
    if (!confirm(msg)) return;
    await supabase.from('categories').delete().eq('id', c.id);
    load();
  }

  const roots = categories.filter((c) => !c.parent_id);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Categories</h1>
        <button onClick={() => setEditing({ name: '', is_active: true, sort_order: 0 })} className="btn-gold !px-4 !py-2 text-sm">
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="mt-6 space-y-3">
        {roots.map((root) => (
          <div key={root.id} className="rounded-lg border bg-white">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                {root.image_url && <img src={root.image_url} alt="" className="h-10 w-10 rounded object-cover" />}
                <div>
                  <p className="font-semibold">{root.name}</p>
                  <p className="text-xs text-muted-foreground">/{root.slug} · order {root.sort_order}{!root.is_active && ' · hidden'}</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => setEditing({ ...root, parent_id: null })} aria-label={`Edit ${root.name}`} className="rounded border p-1.5 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
                <button onClick={() => remove(root)} aria-label={`Delete ${root.name}`} className="rounded border p-1.5 text-destructive hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            {categories.filter((c) => c.parent_id === root.id).length > 0 && (
              <div className="border-t bg-ivory/50 px-4 py-2">
                {categories.filter((c) => c.parent_id === root.id).map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between py-1.5">
                    <p className="text-sm">↳ {ch.name} <span className="text-xs text-muted-foreground">/{ch.slug}</span></p>
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditing({ ...ch })} aria-label={`Edit ${ch.name}`} className="rounded border bg-white p-1 hover:bg-muted"><Pencil className="h-3 w-3" /></button>
                      <button onClick={() => remove(ch)} aria-label={`Delete ${ch.name}`} className="rounded border bg-white p-1 text-destructive hover:bg-red-50"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>Categories organize your products in the storefront.</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name *">
                <Input value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value, slug: editing.slug || slugify(e.target.value) })} />
              </Field>
              <Field label="Slug (URL)">
                <Input value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })} />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} />
              </Field>
              <Field label="Image URL" className="sm:col-span-2">
                <Input value={editing.image_url || ''} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="https://..." />
              </Field>
              <Field label="Parent Category">
                <select
                  value={editing.parent_id || ''}
                  onChange={(e) => setEditing({ ...editing, parent_id: e.target.value || null })}
                  className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                >
                  <option value="">None (top level)</option>
                  {roots.filter((r) => r.id !== editing.id).map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Sort Order">
                <Input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: +e.target.value })} />
              </Field>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={editing.is_active !== false} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
                Active (visible in store)
              </label>
              {error && <p className="text-xs text-destructive sm:col-span-2">{error}</p>}
              <div className="flex gap-2 sm:col-span-2">
                <button onClick={save} disabled={saving} className="btn-gold flex-1">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Category'}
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
