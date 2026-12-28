'use client';

import { useState } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function NewsletterForm({ variant = 'section' }: { variant?: 'section' | 'footer' }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    setState('loading');
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email: email.trim().toLowerCase() });
    if (error) {
      if (error.code === '23505') {
        setState('success');
        setMessage('You are already subscribed — thank you!');
      } else {
        setState('error');
        setMessage('Something went wrong. Please try again.');
      }
      return;
    }
    setState('success');
    setMessage('Subscribed! Welcome to Ammar Store.');
    setEmail('');
  }

  const dark = variant === 'footer';

  return (
    <div className="mt-4">
      <form onSubmit={subscribe} className="flex gap-2">
        <div className="relative flex-1">
          <Mail className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${dark ? 'text-ivory/50' : 'text-muted-foreground'}`} />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            aria-label="Email address"
            className={`w-full rounded-md border py-2.5 pl-10 pr-3 text-sm outline-none transition-colors ${
              dark
                ? 'border-ivory/20 bg-ivory/10 text-ivory placeholder:text-ivory/40 focus:border-gold'
                : 'border-input bg-white focus:border-gold'
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={state === 'loading'}
          className="btn-gold shrink-0 !px-5 !py-2.5"
        >
          {state === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Subscribe'}
        </button>
      </form>
      {state === 'success' && <p className="mt-2 text-xs text-green-600">{message}</p>}
      {state === 'error' && <p className={`mt-2 text-xs ${dark ? 'text-red-400' : 'text-destructive'}`}>{message}</p>}
    </div>
  );
}
