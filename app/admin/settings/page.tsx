'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Save, MessageCircle, Mail, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/format';

interface Shipping { fee: number; free_threshold: number }
interface Contact { email: string; phone: string; address: string }
interface Social { whatsapp: string; instagram: string; facebook: string; tiktok: string }

export default function AdminSettings() {
  const [shipping, setShipping] = useState<Shipping>({ fee: 199, free_threshold: 5000 });
  const [contact, setContact] = useState<Contact>({ email: '', phone: '', address: '' });
  const [social, setSocial] = useState<Social>({ whatsapp: '', instagram: '', facebook: '', tiktok: '' });
  const [messages, setMessages] = useState<{ id: string; name: string; email: string; subject: string | null; message: string; created_at: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const [s, c, so, msgs] = await Promise.all([
      supabase.from('store_settings').select('value').eq('key', 'shipping').maybeSingle(),
      supabase.from('store_settings').select('value').eq('key', 'contact').maybeSingle(),
      supabase.from('store_settings').select('value').eq('key', 'social').maybeSingle(),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
    ]);
    if (s.data?.value) setShipping(s.data.value as Shipping);
    if (c.data?.value) setContact(c.data.value as Contact);
    if (so.data?.value) setSocial(so.data.value as Social);
    setMessages((msgs.data as typeof messages) ?? []);
  }

  async function save() {
    setSaving(true);
    await Promise.all([
      supabase.from('store_settings').upsert({ key: 'shipping', value: shipping }),
      supabase.from('store_settings').upsert({ key: 'contact', value: contact }),
      supabase.from('store_settings').upsert({ key: 'social', value: social }),
    ]);
    setSaving(false);
    setSavedMsg('Settings saved.');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  async function markRead(id: string) {
    await supabase.from('contact_messages').update({ is_read: true }).eq('id', id);
    load();
  }

  async function deleteMessage(id: string) {
    if (!confirm('Delete this message?')) return;
    await supabase.from('contact_messages').delete().eq('id', id);
    load();
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Store Settings</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider">Shipping (Pakistan)</h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <F label="Delivery Fee (PKR)">
              <Input type="number" value={shipping.fee} onChange={(e) => setShipping({ ...shipping, fee: +e.target.value })} />
            </F>
            <F label="Free Delivery Threshold (PKR)">
              <Input type="number" value={shipping.free_threshold} onChange={(e) => setShipping({ ...shipping, free_threshold: +e.target.value })} />
            </F>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Orders at or above the threshold are delivered free. Applied automatically at checkout.
          </p>
        </section>

        <section className="rounded-lg border bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider">Contact Information</h2>
          <div className="mt-4 space-y-3">
            <F label="Email"><Input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} /></F>
            <F label="Phone"><Input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} /></F>
            <F label="Address"><Input value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} /></F>
          </div>
        </section>

        <section className="rounded-lg border bg-white p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
            <MessageCircle className="h-4 w-4 text-gold" /> WhatsApp & Social
          </h2>
          <div className="mt-4 space-y-3">
            <F label="WhatsApp Number (with country code)"><Input value={social.whatsapp} onChange={(e) => setSocial({ ...social, whatsapp: e.target.value })} placeholder="+92 300 0000000" /></F>
            <F label="Instagram URL"><Input value={social.instagram} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} /></F>
            <F label="Facebook URL"><Input value={social.facebook} onChange={(e) => setSocial({ ...social, facebook: e.target.value })} /></F>
            <F label="TikTok URL"><Input value={social.tiktok} onChange={(e) => setSocial({ ...social, tiktok: e.target.value })} /></F>
          </div>
        </section>

        <section className="rounded-lg border bg-white p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider">Payments</h2>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-600" /> Cash on Delivery — active</p>
            <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-600" /> Bank Transfer — active</p>
            <p className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-gray-300" /> Card payments / local gateways — pending configuration</p>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Online payment gateways activate only after credentials are configured and test transactions pass.
          </p>
        </section>
      </div>

      <div className="mt-6 flex items-center gap-3">
        <button onClick={save} disabled={saving} className="btn-gold">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save Settings</>}
        </button>
        {savedMsg && <span className="text-sm font-medium text-green-700">{savedMsg}</span>}
      </div>

      <section className="mt-10 rounded-lg border bg-white p-5">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider">
          <Mail className="h-4 w-4 text-gold" /> Contact Messages
        </h2>
        <div className="mt-4 space-y-3">
          {messages.length === 0 && <p className="text-sm text-muted-foreground">No messages yet.</p>}
          {messages.map((m) => (
            <div key={m.id} className="rounded-md border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">{m.name} <span className="font-normal text-muted-foreground">({m.email})</span></p>
                  {m.subject && <p className="text-xs font-medium text-gold">{m.subject}</p>}
                  <p className="mt-1.5 text-sm text-muted-foreground">{m.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDate(m.created_at)}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button onClick={() => markRead(m.id)} aria-label="Mark as read" className="rounded border p-1.5 hover:bg-muted"><Mail className="h-3.5 w-3.5" /></button>
                  <button onClick={() => deleteMessage(m.id)} aria-label="Delete message" className="rounded border p-1.5 text-destructive hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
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
