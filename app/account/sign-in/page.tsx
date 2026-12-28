'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function SignInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/account';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);
    if (authError) {
      setError(
        authError.message.includes('Invalid login')
          ? 'Incorrect email or password. Please try again.'
          : authError.message
      );
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold">Welcome Back</h1>
        <p className="mt-2 text-sm text-muted-foreground">Sign in to your Ammar Store account.</p>
      </div>

      <form onSubmit={signIn} className="mt-8 space-y-4 rounded-lg border bg-white p-6">
        <div>
          <Label htmlFor="email" className="text-xs font-medium">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" />
        </div>
        <div>
          <Label htmlFor="password" className="text-xs font-medium">Password</Label>
          <div className="relative mt-1.5">
            <Input
              id="password" type={showPw ? 'text' : 'password'} required
              value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password" minLength={6}
            />
            <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && <p className="rounded-md bg-red-50 p-3 text-xs text-destructive">{error}</p>}

        <button type="submit" disabled={loading} className="btn-gold w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
        </button>

        <div className="flex justify-between text-xs">
          <Link href="/account/forgot-password" className="text-muted-foreground hover:text-gold">Forgot password?</Link>
          <Link href="/account/sign-up" className="font-semibold text-gold hover:underline">Create an account</Link>
        </div>
      </form>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}
