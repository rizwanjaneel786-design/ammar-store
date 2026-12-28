# AMMAR STORE — Premium Multi-Category E-Commerce Platform

Complete production-ready e-commerce platform for **Ammar Store** — a Pakistani multi-category
retail and gift shop selling perfumes, watches, beauty & cosmetics, jewellery, accessories,
home & lifestyle products and curated gifts. Prices in PKR, Cash on Delivery and Bank Transfer
supported, full admin dashboard included.

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Lucide icons, Embla Carousel, Framer Motion
- **Backend:** Supabase — PostgreSQL, Authentication, Row Level Security
- **Payments:** Cash on Delivery and Bank Transfer (card gateways pending configuration)

## Features

### Storefront
- Premium homepage: admin-managed hero slider, category grid, trending / bestsellers /
  new arrivals carousels, featured collections, gift studio, testimonials, newsletter
- Full catalogue with search, category/brand/price/availability filters, sorting, pagination
- Product detail pages with image gallery + zoom, variants, reviews, related & recently viewed
- Gift Finder (by occasion, recipient, budget)
- Cart drawer + cart page, coupon codes, delivery-fee logic
- Guest checkout (server-validated via a database function) + customer accounts
- Order confirmation, guest order tracking, account order history, wishlist
- Contact page, FAQs, policies (shipping, returns, privacy, terms)

### Admin Dashboard (`/admin`)
- Role-gated via Supabase auth `app_metadata.role = 'admin'`
- Overview: revenue, orders, customers, products, low-stock alerts, recent orders
- Product management: create/edit/delete, image URLs, pricing, stock, flags
- Category management: hierarchical categories & subcategories, ordering, visibility
- Homepage management: hero slides, promo banners, announcement bar
- Order management: statuses, payment status, printable invoices
- Marketing: coupons, review moderation, testimonials, newsletter subscribers
- Customers: buyer list with lifetime value and order history
- Settings: shipping fees, contact info, WhatsApp/social links, contact inbox

## Environment Variables

Set these in `.env` (pre-configured in Bolt) and in your hosting dashboard for production:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_SITE_URL=https://your-domain.com   # used for canonical URLs and sitemap
```

Database schema and seed data are applied via the migration files in `supabase/migrations/`.

## Creating the First Admin Account

Admin rights are granted through the database — no credentials are hardcoded.

1. Sign up through the website at `/account/sign-up` using the owner's email.
2. In the Supabase Dashboard → Authentication → Users, find that user.
3. Edit the user and add to **App metadata** (raw_app_meta_data):
   ```json
   { "role": "admin" }
   ```
4. Sign out and sign in again, then visit `/admin`. The dashboard unlock is verified
   server-side on every request.

## Local Development

```bash
npm install
npm run dev
```

## Replacing Sample Data

All seeded products, testimonials and hero slides are flagged `is_sample = true`.
Replace them from the admin dashboard (Products, Homepage & Banners, Marketing → Testimonials).

## SEO

- Dynamic metadata + canonical URLs per page, Open Graph support
- XML sitemap at `/sitemap.xml`, robots at `/robots.txt`
- Schema.org structured data: Organization/WebSite (layout), Product + Offer +
  AggregateRating (product pages), BreadcrumbList, FAQPage
- Google Search Console: verify the domain and submit `https://your-domain.com/sitemap.xml`
- Google Analytics: add your GA4 tag script to `app/layout.tsx`

## Deployment

- **Frontend:** deploy to Vercel or Netlify, setting the environment variables above.
- **Database:** the connected Supabase project (migrations already applied).
- **Domain:** point your custom domain at the hosting provider and set
  `NEXT_PUBLIC_SITE_URL` to it so canonical URLs and the sitemap match.
