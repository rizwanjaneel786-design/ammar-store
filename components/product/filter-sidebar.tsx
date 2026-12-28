'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Category, Brand } from '@/lib/types';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

interface FilterSidebarProps {
  categories: Category[];
  brands: Brand[];
}

export function FilterSidebar({ categories, brands }: FilterSidebarProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    router.push(`/products?${next.toString()}`);
    setMobileOpen(false);
  }

  const selectedCats = params.get('category')?.split(',').filter(Boolean) ?? [];
  const selectedBrands = params.get('brand')?.split(',').filter(Boolean) ?? [];
  const topCategories = categories.filter((c) => !c.parent_id);

  function toggleMulti(key: string, slug: string, current: string[]) {
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    updateParam(key, next.length ? next.join(',') : null);
  }

  const content = (
    <div className="space-y-1">
      <Accordion type="multiple" defaultValue={['cat', 'brand', 'price']}>
        <AccordionItem value="cat">
          <AccordionTrigger className="text-sm font-semibold">Categories</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5">
              {topCategories.map((cat) => (
                <div key={cat.id}>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`cat-${cat.slug}`}
                      checked={selectedCats.includes(cat.slug)}
                      onCheckedChange={() => toggleMulti('category', cat.slug, selectedCats)}
                    />
                    <Label htmlFor={`cat-${cat.slug}`} className="cursor-pointer text-sm">{cat.name}</Label>
                  </div>
                  {categories.filter((c) => c.parent_id === cat.id).length > 0 && (
                    <div className="ml-6 mt-1 space-y-1.5">
                      {categories.filter((c) => c.parent_id === cat.id).map((ch) => (
                        <div key={ch.id} className="flex items-center gap-2">
                          <Checkbox
                            id={`cat-${ch.slug}`}
                            checked={selectedCats.includes(ch.slug)}
                            onCheckedChange={() => toggleMulti('category', ch.slug, selectedCats)}
                          />
                          <Label htmlFor={`cat-${ch.slug}`} className="cursor-pointer text-xs text-muted-foreground">{ch.name}</Label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="brand">
          <AccordionTrigger className="text-sm font-semibold">Brands</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-1.5">
              {brands.map((b) => (
                <div key={b.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`brand-${b.slug}`}
                    checked={selectedBrands.includes(b.slug)}
                    onCheckedChange={() => toggleMulti('brand', b.slug, selectedBrands)}
                  />
                  <Label htmlFor={`brand-${b.slug}`} className="cursor-pointer text-sm">{b.name}</Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="price">
          <AccordionTrigger className="text-sm font-semibold">Price Range (PKR)</AccordionTrigger>
          <AccordionContent>
            <PriceFilter />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="avail">
          <AccordionTrigger className="text-sm font-semibold">Availability</AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="instock"
                  checked={params.get('inStock') === 'true'}
                  onCheckedChange={(v) => updateParam('inStock', v ? 'true' : null)}
                />
                <Label htmlFor="instock" className="cursor-pointer text-sm">In Stock Only</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="onsale"
                  checked={params.get('onSale') === 'true'}
                  onCheckedChange={(v) => updateParam('onSale', v ? 'true' : null)}
                />
                <Label htmlFor="onsale" className="cursor-pointer text-sm">On Sale</Label>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {params.toString() && (
        <Button variant="outline" className="mt-4 w-full" onClick={() => router.push('/products')}>
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-32 rounded-lg border bg-white p-4">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
            <SlidersHorizontal className="h-4 w-4 text-gold" /> Filters
          </h2>
          {content}
        </div>
      </aside>

      <div className="lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full">
              <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80 overflow-y-auto p-4">
            <SheetTitle className="text-base">Filters</SheetTitle>
            <div className="mt-4">{content}</div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

function PriceFilter() {
  const router = useRouter();
  const params = useSearchParams();
  const [min, setMin] = useState(params.get('min') || '');
  const [max, setMax] = useState(params.get('max') || '');

  function apply() {
    const next = new URLSearchParams(params.toString());
    if (min) next.set('min', min);
    else next.delete('min');
    if (max) next.set('max', max);
    else next.delete('max');
    next.delete('page');
    router.push(`/products?${next.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        value={min}
        onChange={(e) => setMin(e.target.value)}
        placeholder="Min"
        aria-label="Minimum price"
        className="w-full rounded-md border border-input px-2 py-1.5 text-sm"
      />
      <span className="text-muted-foreground">–</span>
      <input
        type="number"
        value={max}
        onChange={(e) => setMax(e.target.value)}
        placeholder="Max"
        aria-label="Maximum price"
        className="w-full rounded-md border border-input px-2 py-1.5 text-sm"
      />
      <button onClick={apply} className="btn-dark shrink-0 !px-3 !py-1.5 text-xs">Go</button>
    </div>
  );
}
