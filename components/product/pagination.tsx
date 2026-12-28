'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  const router = useRouter();
  const params = useSearchParams();

  function go(p: number) {
    const next = new URLSearchParams(params.toString());
    next.set('page', String(p));
    window.scrollTo({ top: 0 });
    router.push(`/products?${next.toString()}`);
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
      <button
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className="rounded-md border p-2 disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
          <button
            onClick={() => go(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`min-w-9 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              p === page ? 'bg-charcoal text-ivory' : 'hover:bg-muted'
            }`}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
        className="rounded-md border p-2 disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
