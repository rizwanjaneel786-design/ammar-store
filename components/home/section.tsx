import Link from 'next/link';

interface SectionProps {
  title: string;
  subtitle?: string;
  link?: { href: string; label: string };
  children: React.ReactNode;
}

export function Section({ title, subtitle, link, children }: SectionProps) {
  return (
    <section>
      <div className="container-page mb-8 flex items-end justify-between">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {link && (
          <Link href={link.href} className="hidden shrink-0 text-sm font-semibold text-gold hover:underline sm:block">
            {link.label} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
