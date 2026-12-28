import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center justify-center gap-5 py-28 text-center">
      <p className="font-display text-6xl font-bold text-gold">404</p>
      <h1 className="font-display text-2xl font-bold">Page Not Found</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        The page you are looking for may have moved or no longer exists. Try exploring our collections instead.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="btn-gold">Back to Home</Link>
        <Link href="/products" className="btn-outline">Browse Products</Link>
      </div>
    </div>
  );
}
