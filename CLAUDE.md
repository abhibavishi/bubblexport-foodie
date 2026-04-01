# FoodDash - Restaurant Ordering App

## Overview

FoodDash is a full-stack restaurant ordering application built with Next.js 15, Supabase, and TypeScript. This project demonstrates how a Bubble.io template can be rebuilt as a modern, high-performance web application.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: Supabase (PostgreSQL + Auth + Realtime)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui (Radix primitives)
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Fonts**: Inter via next/font

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin dashboard pages
│   │   ├── orders/        # Order management
│   │   ├── menu/          # Menu item management
│   │   └── stats/         # Analytics dashboard
│   ├── auth/              # Authentication pages
│   │   ├── login/
│   │   └── signup/
│   ├── checkout/          # Checkout flow
│   ├── menu/              # Customer menu pages
│   │   └── [id]/          # Individual item pages
│   └── order/[id]/        # Order tracking
├── components/
│   ├── ui/                # Reusable UI components (shadcn/ui)
│   ├── layout/            # Header, Footer, ThemeProvider
│   ├── cart/              # Cart components
│   └── admin/             # Admin-specific components
├── lib/
│   ├── supabase/          # Supabase client setup
│   └── utils.ts           # Utility functions
├── store/                 # Zustand stores
│   ├── cart.ts           # Cart state
│   └── auth.ts           # Auth state
├── types/                 # TypeScript types
└── middleware.ts          # Auth middleware
```

## Key Files

- `supabase/schema.sql` - Database schema with RLS policies
- `src/lib/utils.ts` - Utility functions and constants
- `src/store/cart.ts` - Cart state with persistence
- `src/types/index.ts` - TypeScript interfaces

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Features

### Customer-Facing
- Landing page with hero and featured items
- Menu browsing with category filters and search
- Dietary preference filters (vegetarian, vegan, gluten-free, spicy)
- Item customization with options
- Cart with quantity controls
- Checkout with delivery address
- Real-time order tracking

### Admin Dashboard
- Live order management with status updates
- Menu item CRUD operations
- Revenue and order statistics
- Real-time updates via Supabase subscriptions

## Database

Uses Supabase PostgreSQL with these tables:
- `profiles` - User profiles with roles
- `categories` - Menu categories
- `menu_items` - Food items
- `menu_item_options` - Customization options
- `menu_item_option_values` - Option values
- `orders` - Customer orders
- `order_items` - Order line items

All tables have Row Level Security (RLS) policies for proper access control.

## Design Decisions

- Orange/amber accent color for food-focused branding
- Mobile-first for customer, desktop-first for admin
- Dark/light mode via next-themes
- Framer Motion for smooth animations
- Zustand with persistence for cart state
- Server-side middleware for auth protection
