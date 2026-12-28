'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, MailCheck } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function reset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/account/reset-password`,
    });
    setLoading(false);
    setSent(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-lg border bg-white p-6">
        {sent ? (
          <div className="text-center">
            <MailCheck className="mx-auto h-10 w-10 text-green-600" />
            <h1 className="mt-4 font-display text-xl font-bold">Check your email</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              If an account exists for {email}, a password reset link is on its way.
            </p>
          </div>
        ) : (
          <>
            <h1 className="font-display text-xl font-bold">Reset Password</h1>
            <p className="mt-2 text-sm text-muted-foreground">Enter your account email and we will send you a reset link.</p>
            <form onSubmit={reset} className="mt-5 space-y-4">
              <div>
                <Label htmlFor="email" className="text-xs font-medium">Email</Label>
                <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5" />
              </div>
              <button type="submit" disabled={loading} className="btn-gold w-full">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}
        <p className="mt-4 text-center text-xs">
          <Link href="/account/sign-in" className="text-gold hover:underline">← Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
