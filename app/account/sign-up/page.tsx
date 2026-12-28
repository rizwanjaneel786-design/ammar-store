'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { display_name: name.trim().slice(0, 80) } },
    });
    setLoading(false);
    if (authError) {
      setError(
        authError.message.includes('already registered')
          ? 'An account with this email already exists. Try signing in.'
          : authError.message
      );
      return;
    }
    if (data.session) {
      router.push('/account');
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold">Create Account</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Join Ammar Store for faster checkout, order tracking and a saved wishlist.
        </p>
      </div>

      <form onSubmit={signUp} className="mt-8 space-y-4 rounded-lg border bg-white p-6">
        <div>
          <Label htmlFor="name" className="text-xs font-medium">Full Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmed Ali" className="mt-1.5" maxLength={80} />
        </div>
        <div>
          <Label htmlFor="email" className="text-xs font-medium">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="password" className="text-xs font-medium">Password</Label>
          <div className="relative mt-1.5">
            <Input
              id="password" type={showPw ? 'text' : 'password'} required value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6}
            />
            <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && <p className="rounded-md bg-red-50 p-3 text-xs text-destructive">{error}</p>}

        <button type="submit" disabled={loading} className="btn-gold w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Account'}
        </button>

        <p className="text-center text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link href="/account/sign-in" className="font-semibold text-gold hover:underline">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
