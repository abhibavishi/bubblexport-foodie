import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

import { ThemeProvider } from '@/components/layout/theme-provider';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { CartSheet } from '@/components/cart/cart-sheet';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'FoodDash - Delicious Food Delivered',
  description:
    'Order delicious food from FoodDash. Fresh ingredients, amazing taste, fast delivery to your doorstep.',
  keywords: ['food delivery', 'restaurant', 'order food', 'delivery app'],
  authors: [{ name: 'BubbleExport.com' }],
  openGraph: {
    title: 'FoodDash - Delicious Food Delivered',
    description: 'Order delicious food from FoodDash. Fast delivery to your doorstep.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartSheet />
          <Toaster position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
