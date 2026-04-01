# FoodDash - Restaurant Ordering App

A modern, full-stack restaurant ordering application built with Next.js 15, Supabase, and TypeScript. This project is a production-quality rebuild of a popular Bubble.io template, showcasing how no-code apps can be transformed into blazing-fast web applications.

Built for [BubbleExport.com](https://bubblexport.com)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-username%2Ffooddash&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY&envDescription=Supabase%20credentials%20required&envLink=https%3A%2F%2Fsupabase.com%2Fdocs%2Fguides%2Fgetting-started)

## Features

### Customer Experience
- Beautiful landing page with hero section and featured items
- Full menu browsing with category tabs and search
- Dietary filters (Vegetarian, Vegan, Gluten-Free, Spicy)
- Item detail pages with customization options
- Slide-out cart with quantity controls
- Complete checkout flow with delivery address
- Real-time order tracking with status updates
- User authentication (sign up, login)

### Admin Dashboard
- Live order feed with status management
- Full menu item CRUD (Create, Read, Update, Delete)
- Analytics dashboard with revenue and order statistics
- Real-time updates via Supabase subscriptions

### Technical Highlights
- Built with Next.js 15 App Router
- Supabase for auth, database, and real-time
- TypeScript for type safety
- Tailwind CSS v4 with custom theme
- shadcn/ui components (Radix primitives)
- Zustand for state management with persistence
- Framer Motion animations
- Dark/light mode support
- Mobile-first responsive design

## Getting Started

### Prerequisites

- Node.js 18+ (20+ recommended)
- npm or yarn
- Supabase account

### 1. Clone the repository

```bash
git clone https://github.com/your-username/fooddash.git
cd fooddash
```

### 2. Install dependencies

```bash
npm install --legacy-peer-deps
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor and run the contents of `supabase/schema.sql`
3. Copy your project URL and anon key from Settings > API

### 4. Configure environment variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── admin/             # Admin dashboard
│   │   ├── auth/              # Auth pages
│   │   ├── checkout/          # Checkout page
│   │   ├── menu/              # Menu pages
│   │   └── order/             # Order tracking
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   ├── layout/            # Layout components
│   │   ├── cart/              # Cart components
│   │   └── admin/             # Admin components
│   ├── lib/
│   │   ├── supabase/          # Supabase clients
│   │   └── utils.ts           # Utilities
│   ├── store/                 # Zustand stores
│   └── types/                 # TypeScript types
├── supabase/
│   └── schema.sql             # Database schema
└── public/                    # Static assets
```

## Database Schema

The app uses the following main tables:

- **profiles** - User profiles with customer/admin roles
- **categories** - Menu categories
- **menu_items** - Food items with dietary tags
- **menu_item_options** - Customization options (sizes, toppings)
- **menu_item_option_values** - Option values with price adjustments
- **orders** - Customer orders with delivery info
- **order_items** - Order line items

All tables have Row Level Security (RLS) policies for proper access control.

## Creating an Admin User

After running the schema, you can create an admin user by:

1. Sign up through the app normally
2. Run this SQL in the Supabase SQL Editor:

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

The `vercel.json` is already configured for proper dependency installation.

## Scripts

```bash
npm run dev      # Start development server with Turbopack
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15 (App Router) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Real-time | Supabase Realtime |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (Radix) |
| State | Zustand |
| Animations | Framer Motion |
| Icons | Lucide React |
| Notifications | Sonner |

## License

MIT License - feel free to use this project for your own purposes.

## Credits

Built with care by [BubbleExport.com](https://bubblexport.com) - Converting Bubble.io templates to modern code.
