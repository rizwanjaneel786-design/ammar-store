'use client';

import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, Send, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    await supabase.from('contact_messages').insert({
      name: form.name.trim().slice(0, 120),
      email: form.email.trim().slice(0, 200),
      subject: form.subject.trim().slice(0, 200) || null,
      message: form.message.trim().slice(0, 2000),
    });
    setSending(false);
    setSent(true);
  }

  return (
    <div className="container-page py-10">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold">Contact Us</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Questions about a product, an order or a gift? We are happy to help.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-8 lg:grid-cols-[1fr_320px]">
        <div className="rounded-lg border bg-white p-6">
          {sent ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
              <h2 className="mt-4 font-display text-xl font-bold">Message Received</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Thank you for reaching out. Our team will reply within 1–2 business days.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="name" className="text-xs font-medium">Your Name *</Label>
                  <Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5" maxLength={120} />
                </div>
                <div>
                  <Label htmlFor="email" className="text-xs font-medium">Email *</Label>
                  <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5" />
                </div>
              </div>
              <div>
                <Label htmlFor="subject" className="text-xs font-medium">Subject</Label>
                <Input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="mt-1.5" maxLength={200} />
              </div>
              <div>
                <Label htmlFor="message" className="text-xs font-medium">Message *</Label>
                <Textarea id="message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5} className="mt-1.5" maxLength={2000} />
              </div>
              <button type="submit" disabled={sending} className="btn-gold w-full sm:w-auto">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Send Message</>}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-lg border bg-white p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider">Reach Us</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-gold" /> hello@ammarstore.pk</p>
              <p className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-gold" /> +92 300 0000000</p>
              <p className="flex items-center gap-2.5">
                <MessageCircle className="h-4 w-4 text-gold" />
                <a href="https://wa.me/923000000000" target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                  WhatsApp Chat
                </a>
              </p>
              <p className="flex items-center gap-2.5"><MapPin className="h-4 w-4 text-gold" /> Serving customers across Pakistan</p>
            </div>
          </div>
          <div className="rounded-lg bg-ivory p-5 text-sm text-muted-foreground">
            <p className="font-semibold text-charcoal">Business Hours</p>
            <p className="mt-2">Monday – Saturday: 10am – 8pm</p>
            <p>Friday: 2pm – 8pm (prayer break)</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
