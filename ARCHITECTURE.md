# Semijoias Manager — Architecture

## Stack

| Technology | Justification |
|---|---|
| **Next.js 16 (App Router)** | SSR/ISR for catalog SEO, API routes for mutations, Vercel-native — single deployment covers backend + frontend |
| **Supabase** | PostgreSQL + Auth + Storage in one managed service; free tier covers MVP; RLS enforces auth at DB level without custom middleware |
| **Tailwind CSS** | Utility-first removes bikeshedding on CSS; enables rapid responsive UI iteration |
| **shadcn/ui** | Accessible, unstyled components built on Radix; no visual debt; easily customizable |
| **React Hook Form + Zod** | Type-safe form validation; zero runtime bloat; schema shared between client and server |
| **Recharts** | Composable, declarative charts for dashboard; lightweight (tree-shakeable) |
| **Lucide React** | Consistent icon set, tree-shakeable, actively maintained |

## Architecture Overview

```
Two audiences, one deployment:

┌──────────────────────────────────┐
│  Public (no auth)                │
│  /            → Catalog          │
│  /produto/[id] → Product detail  │
└──────────────────────────────────┘

┌──────────────────────────────────┐
│  Admin (Supabase Auth required)  │
│  /admin/login      → Login       │
│  /admin/dashboard  → KPI charts  │
│  /admin/produtos   → CRUD        │
│  /admin/vendas     → Sales log   │
└──────────────────────────────────┘
```

Auth enforcement is **dual-layered**:
1. `src/middleware.ts` — redirects unauthenticated requests from `/admin/*` to `/admin/login`
2. Admin layout server component — second check via `supabase.auth.getUser()` before rendering

## Folder Structure

```
src/
├── app/
│   ├── (public)/          # No auth — user-facing pages
│   │   ├── layout.tsx     # Header with shop name + WhatsApp link
│   │   ├── page.tsx       # Catalog (ISR, revalidates every 60s)
│   │   └── produto/[id]/  # Product detail + WhatsApp CTA
│   ├── (admin)/           # Requires Supabase Auth session
│   │   ├── layout.tsx     # Sidebar navigation
│   │   ├── login/         # Email + password login form
│   │   ├── dashboard/     # KPI cards + sales charts
│   │   ├── produtos/      # List, create (/novo), edit (/[id])
│   │   └── vendas/        # List, register (/nova)
│   ├── layout.tsx         # Root — fonts, Sonner toaster
│   └── page.tsx           # Re-exports (public)/page
├── components/
│   ├── catalog/           # ProductCard, CatalogFilters, WhatsAppButton
│   ├── admin/             # ProductForm, SaleForm, charts, action buttons
│   └── ui/                # shadcn components (auto-generated)
├── lib/
│   ├── supabase/
│   │   ├── client.ts      # Browser (SSR hydration)
│   │   └── server.ts      # Server Components (uses cookies())
│   └── validations/
│       ├── product.ts     # Zod schema for products
│       └── sale.ts        # Zod schema for sales + categories
├── middleware.ts           # Auth guard for /admin/*
└── types/
    └── index.ts            # Shared TypeScript types
```

## Database Schema

```
categories
  id, name, created_at

products
  id, name, description, price, category_id (FK),
  images (text[]), stock, active, created_at, updated_at

sales
  id, product_id (FK nullable), product_name (denormalized),
  quantity, unit_price, total_price,
  customer_name, customer_phone, notes, sold_at
```

**RLS Policies:**
- `products`: public SELECT where `active = true`; authenticated users can read all + mutate
- `categories`: public SELECT; authenticated mutate
- `sales`: authenticated only

## How to Run

### Prerequisites
- Node.js ≥ 20 (recommended; v18 works with warnings)
- A [Supabase](https://supabase.com) project (free tier sufficient)

### Setup

```bash
# 1. Clone and install
git clone <repo>
cd semijoias-manager
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Edit .env.local with your Supabase URL, anon key, and WhatsApp number

# 3. Run DB migration
# Go to Supabase Dashboard → SQL Editor → paste contents of:
# supabase/migrations/001_initial_schema.sql

# 4. Create storage bucket
# Supabase Dashboard → Storage → New bucket → name: "product-images" → Public: ON

# 5. Create admin user
# Supabase Dashboard → Authentication → Users → Invite user (or Add user)

# 6. Start development server
npm run dev
```

Open:
- **Catalog**: http://localhost:3000
- **Admin**: http://localhost:3000/admin/login

## Environment Variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (public, read-only for unauthenticated) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Store WhatsApp number (international format, digits only) |

## Cost Estimate (Production)

| Service | Free Tier | Est. Cost at Scale |
|---|---|---|
| Vercel (hosting) | 100GB/mo bandwidth | ~$20/mo Pro |
| Supabase (DB + Auth + Storage) | 500MB DB, 1GB storage, 50MB files | ~$25/mo Pro |
| **Total MVP** | **$0** | **~$45/mo** |

Storage note: 5 images × 1MB avg × 100 products ≈ 500MB — comfortably within free tier.

## Patterns

- **Server Components by default** — only use `"use client"` for interactive mutations
- **ISR on catalog** — `export const revalidate = 60` means the catalog rebuilds every 60 seconds automatically
- **Optimistic routing** — `router.refresh()` after mutations triggers Next.js cache invalidation
- **Denormalized `product_name` in sales** — preserves history if a product is later renamed or deleted
- **WhatsApp link format**: `https://wa.me/{number}?text={encoded_message}` — opens native app on mobile, web.whatsapp.com on desktop
