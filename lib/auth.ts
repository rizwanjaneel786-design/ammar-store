'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user: session?.user as User | null, loading };
}

export async function isAdmin(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) return false;
  const role = data.session.user.app_metadata?.role;
  return role === 'admin';
}

export function useRequireAdmin() {
  const router = useRouter();
  const { session, loading } = useSession();
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/account/sign-in?next=/admin');
      return;
    }
    isAdmin().then((v) => {
      if (!v) router.replace('/');
      else {
        setOk(true);
        setChecked(true);
      }
    });
  }, [session, loading, router]);

  return { session, loading: loading || !checked, ok };
}
