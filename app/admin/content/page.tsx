'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { HeroSlide, PromoSection } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';

export default function AdminContent() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [promos, setPromos] = useState<PromoSection[]>([]);
  const [editingSlide, setEditingSlide] = useState<Partial<HeroSlide> | null>(null);
  const [editingPromo, setEditingPromo] = useState<Partial<PromoSection> | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [s, p, settings] = await Promise.all([
      supabase.from('hero_slides').select('*').order('sort_order'),
      supabase.from('promo_sections').select('*').order('sort_order'),
      supabase.from('store_settings').select('value').eq('key', 'announcement').maybeSingle(),
    ]);
    setSlides((s.data as HeroSlide[]) ?? []);
    setPromos((p.data as PromoSection[]) ?? []);
    const value = settings.data?.value as { messages?: string[] } | undefined;
    setAnnouncement((value?.messages ?? []).join('\n'));
  }

  async function saveSlide() {
    if (!editingSlide?.title?.trim() || !editingSlide?.image_url?.trim()) return;
    setSaving(true);
    const payload = { ...editingSlide, sort_order: Number(editingSlide.sort_order) || 0 };
    const { error } = editingSlide.id
      ? await supabase.from('hero_slides').update(payload).eq('id', editingSlide.id)
      : await supabase.from('hero_slides').insert(payload);
    setSaving(false);
    if (!error) {
      setEditingSlide(null);
      load();
    }
  }

  async function savePromo() {
    if (!editingPromo?.title?.trim() || !editingPromo?.image_url?.trim()) return;
    setSaving(true);
    const payload = { ...editingPromo, sort_order: Number(editingPromo.sort_order) || 0 };
    const { error } = editingPromo.id
      ? await supabase.from('promo_sections').update(payload).eq('id', editingPromo.id)
      : await supabase.from('promo_sections').insert(payload);
    setSaving(false);
    if (!error) {
      setEditingPromo(null);
      load();
    }
  }

  async function deleteSlide(id: string) {
    if (!confirm('Delete this slide?')) return;
    await supabase.from('hero_slides').delete().eq('id', id);
    load();
  }

  async function deletePromo(id: string) {
    if (!confirm('Delete this promotional banner?')) return;
    await supabase.from('promo_sections').delete().eq('id', id);
    load();
  }

  async function saveAnnouncement() {
    setSaving(true);
    const messages = announcement.split('\n').map((m) => m.trim()).filter(Boolean);
    await supabase.from('store_settings').upsert({ key: 'announcement', value: { messages } });
    setSaving(false);
    setSavedMsg('Announcement bar updated.');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Homepage & Banners</h1>

      {/* Announcement bar */}
      <section className="mt-6 rounded-lg border bg-white p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider">Announcement Bar</h2>
        <p className="mt-1 text-xs text-muted-foreground">One message per line — messages rotate every few seconds.</p>
        <Textarea value={announcement} onChange={(e) => setAnnouncement(e.target.value)} rows={3} className="mt-3" />
        <div className="mt-3 flex items-center gap-3">
          <button onClick={saveAnnouncement} disabled={saving} className="btn-gold !px-5 !py-2 text-sm">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Announcement'}
          </button>
          {savedMsg && <span className="text-xs font-medium text-green-700">{savedMsg}</span>}
        </div>
      </section>

      {/* Hero slides */}
      <section className="mt-6 rounded-lg border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">Hero Slider Slides</h2>
          <button
            onClick={() => setEditingSlide({ title: '', is_active: true, sort_order: slides.length + 1, cta_text: 'Shop Now' })}
            className="btn-dark !px-4 !py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Slide
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {slides.map((s) => (
            <div key={s.id} className="flex items-center gap-3 rounded-md border p-3">
              <img src={s.image_url} alt="" className="h-12 w-20 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{s.title}</p>
                <p className="text-xs text-muted-foreground">
                  {s.cta_text} → {s.cta_url} · order {s.sort_order}{!s.is_active && ' · disabled'}
                </p>
              </div>
              <button onClick={() => setEditingSlide({ ...s })} aria-label={`Edit slide ${s.title}`} className="rounded border p-1.5 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => deleteSlide(s.id)} aria-label={`Delete slide ${s.title}`} className="rounded border p-1.5 text-destructive hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
          {slides.length === 0 && <p className="text-sm text-muted-foreground">No slides yet.</p>}
        </div>
      </section>

      {/* Promo sections */}
      <section className="mt-6 rounded-lg border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider">Promotional Banners</h2>
          <button
            onClick={() => setEditingPromo({ title: '', is_active: true, sort_order: promos.length + 1, section_key: 'seasonal' })}
            className="btn-dark !px-4 !py-2 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Banner
          </button>
        </div>
        <div className="mt-4 space-y-2">
          {promos.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-md border p-3">
              <img src={p.image_url} alt="" className="h-12 w-20 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.section_key} · {p.cta_text} → {p.cta_url}{!p.is_active && ' · disabled'}</p>
              </div>
              <button onClick={() => setEditingPromo({ ...p })} aria-label={`Edit ${p.title}`} className="rounded border p-1.5 hover:bg-muted"><Pencil className="h-3.5 w-3.5" /></button>
              <button onClick={() => deletePromo(p.id)} aria-label={`Delete ${p.title}`} className="rounded border p-1.5 text-destructive hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
      </section>

      {/* Slide dialog */}
      <Dialog open={!!editingSlide} onOpenChange={(o) => !o && setEditingSlide(null)}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSlide?.id ? 'Edit Slide' : 'Add Slide'}</DialogTitle>
            <DialogDescription>Hero slides appear on the homepage slider.</DialogDescription>
          </DialogHeader>
          {editingSlide && (
            <div className="grid gap-4">
              <LField label="Headline *"><Input value={editingSlide.title || ''} onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })} /></LField>
              <LField label="Subheading"><Textarea value={editingSlide.subtitle || ''} onChange={(e) => setEditingSlide({ ...editingSlide, subtitle: e.target.value })} rows={2} /></LField>
              <div className="grid grid-cols-2 gap-3">
                <LField label="CTA Text"><Input value={editingSlide.cta_text || ''} onChange={(e) => setEditingSlide({ ...editingSlide, cta_text: e.target.value })} /></LField>
                <LField label="CTA URL"><Input value={editingSlide.cta_url || ''} onChange={(e) => setEditingSlide({ ...editingSlide, cta_url: e.target.value })} placeholder="/products" /></LField>
              </div>
              <LField label="Desktop Image URL *"><Input value={editingSlide.image_url || ''} onChange={(e) => setEditingSlide({ ...editingSlide, image_url: e.target.value })} /></LField>
              <LField label="Mobile Image URL"><Input value={editingSlide.mobile_image_url || ''} onChange={(e) => setEditingSlide({ ...editingSlide, mobile_image_url: e.target.value })} /></LField>
              <div className="grid grid-cols-2 items-end gap-3">
                <LField label="Sort Order"><Input type="number" value={editingSlide.sort_order ?? 0} onChange={(e) => setEditingSlide({ ...editingSlide, sort_order: +e.target.value })} /></LField>
                <label className="flex items-center gap-2 pb-2 text-sm">
                  <input type="checkbox" checked={editingSlide.is_active !== false} onChange={(e) => setEditingSlide({ ...editingSlide, is_active: e.target.checked })} />
                  Active
                </label>
              </div>
              <button onClick={saveSlide} disabled={saving} className="btn-gold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Slide'}</button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Promo dialog */}
      <Dialog open={!!editingPromo} onOpenChange={(o) => !o && setEditingPromo(null)}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPromo?.id ? 'Edit Promotional Banner' : 'Add Promotional Banner'}</DialogTitle>
            <DialogDescription>Promotional banners appear as wide banners on the homepage.</DialogDescription>
          </DialogHeader>
          {editingPromo && (
            <div className="grid gap-4">
              <LField label="Title *"><Input value={editingPromo.title || ''} onChange={(e) => setEditingPromo({ ...editingPromo, title: e.target.value })} /></LField>
              <LField label="Subtitle"><Textarea value={editingPromo.subtitle || ''} onChange={(e) => setEditingPromo({ ...editingPromo, subtitle: e.target.value })} rows={2} /></LField>
              <div className="grid grid-cols-2 gap-3">
                <LField label="CTA Text"><Input value={editingPromo.cta_text || ''} onChange={(e) => setEditingPromo({ ...editingPromo, cta_text: e.target.value })} /></LField>
                <LField label="CTA URL"><Input value={editingPromo.cta_url || ''} onChange={(e) => setEditingPromo({ ...editingPromo, cta_url: e.target.value })} /></LField>
              </div>
              <LField label="Image URL *"><Input value={editingPromo.image_url || ''} onChange={(e) => setEditingPromo({ ...editingPromo, image_url: e.target.value })} /></LField>
              <div className="grid grid-cols-2 items-end gap-3">
                <LField label="Section">
                  <select
                    value={editingPromo.section_key || 'seasonal'}
                    onChange={(e) => setEditingPromo({ ...editingPromo, section_key: e.target.value })}
                    className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                  >
                    <option value="seasonal">Seasonal Offers</option>
                    <option value="new">New Collections</option>
                    <option value="bundles">Gift Bundles</option>
                    <option value="limited">Limited-Time</option>
                  </select>
                </LField>
                <LField label="Sort Order"><Input type="number" value={editingPromo.sort_order ?? 0} onChange={(e) => setEditingPromo({ ...editingPromo, sort_order: +e.target.value })} /></LField>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={editingPromo.is_active !== false} onChange={(e) => setEditingPromo({ ...editingPromo, is_active: e.target.checked })} />
                Active
              </label>
              <button onClick={savePromo} disabled={saving} className="btn-gold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Banner'}</button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function LField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs font-medium">{label}</Label>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
