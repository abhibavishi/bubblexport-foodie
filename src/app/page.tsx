'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Truck, Star, ChefHat, Leaf, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';
import { MenuItem, Category } from '@/types';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export default function HomePage() {
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();

      const [itemsResult, categoriesResult] = await Promise.all([
        supabase
          .from('menu_items')
          .select('*, category:categories(*)')
          .eq('is_featured', true)
          .eq('is_available', true)
          .limit(6),
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
      ]);

      if (itemsResult.data) setFeaturedItems(itemsResult.data);
      if (categoriesResult.data) setCategories(categoriesResult.data);
      setLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-orange-950/20 dark:via-amber-950/20 dark:to-yellow-950/20">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <Badge variant="secondary" className="w-fit">
                Fast Delivery Available
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                Delicious Food,
                <span className="gradient-text"> Delivered Fast</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-md">
                Experience the finest cuisine delivered right to your doorstep. Fresh ingredients,
                amazing taste, and lightning-fast delivery.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="font-semibold">
                  <Link href="/menu">
                    Order Now
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/menu">View Menu</Link>
                </Button>
              </div>

              {/* Stats */}
              <div className="flex gap-8 pt-4">
                <div>
                  <p className="text-2xl font-bold text-orange-500">15min</p>
                  <p className="text-sm text-muted-foreground">Avg Delivery</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-500">4.9</p>
                  <p className="text-sm text-muted-foreground">Rating</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-orange-500">10k+</p>
                  <p className="text-sm text-muted-foreground">Happy Customers</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full blur-3xl opacity-20" />
                <Image
                  src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600"
                  alt="Delicious pizza"
                  fill
                  className="object-cover rounded-3xl shadow-2xl"
                  priority
                />
              </div>
              {/* Floating cards */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-4 -left-4 bg-background rounded-xl p-4 shadow-lg border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Fast Delivery</p>
                    <p className="text-xs text-muted-foreground">15-30 minutes</p>
                  </div>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="absolute -top-4 -right-4 bg-background rounded-xl p-4 shadow-lg border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center">
                    <Star className="h-5 w-5 text-orange-500 fill-orange-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Top Rated</p>
                    <p className="text-xs text-muted-foreground">4.9/5 Stars</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-6 md:grid-cols-3"
          >
            {[
              {
                icon: Truck,
                title: 'Fast Delivery',
                description: 'Get your food delivered in 15-30 minutes',
              },
              {
                icon: ChefHat,
                title: 'Quality Food',
                description: 'Made with fresh, premium ingredients',
              },
              {
                icon: Star,
                title: 'Best Prices',
                description: 'Competitive prices with great value',
              },
            ].map((feature, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <Card className="text-center h-full">
                  <CardContent className="pt-6">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center">
                      <feature.icon className="h-6 w-6 text-orange-500" />
                    </div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold mb-2">Browse Categories</h2>
            <p className="text-muted-foreground">Find your favorite dishes by category</p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4"
          >
            {loading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="text-center">
                    <Skeleton className="h-20 w-20 rounded-full mx-auto mb-2" />
                    <Skeleton className="h-4 w-16 mx-auto" />
                  </div>
                ))
              : categories.map((category) => (
                  <motion.div key={category.id} variants={fadeInUp}>
                    <Link
                      href={`/menu?category=${category.slug}`}
                      className="group flex flex-col items-center"
                    >
                      <div className="h-20 w-20 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/30 dark:to-amber-900/30 flex items-center justify-center mb-2 transition-transform group-hover:scale-110">
                        <span className="text-2xl">
                          {category.slug === 'appetizers' && '🥗'}
                          {category.slug === 'main-courses' && '🍽️'}
                          {category.slug === 'pizzas' && '🍕'}
                          {category.slug === 'burgers' && '🍔'}
                          {category.slug === 'salads' && '🥬'}
                          {category.slug === 'desserts' && '🍰'}
                          {category.slug === 'beverages' && '🥤'}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-center">{category.name}</span>
                    </Link>
                  </motion.div>
                ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Items Section */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-between items-center mb-10"
          >
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Items</h2>
              <p className="text-muted-foreground">Our most popular dishes</p>
            </div>
            <Button asChild variant="outline">
              <Link href="/menu">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i}>
                    <Skeleton className="aspect-video w-full" />
                    <CardContent className="p-4">
                      <Skeleton className="h-5 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <div className="flex justify-between">
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-9 w-24" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              : featuredItems.map((item) => (
                  <motion.div key={item.id} variants={fadeInUp}>
                    <Link href={`/menu/${item.slug}`}>
                      <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="relative aspect-video overflow-hidden">
                          {item.image_url ? (
                            <Image
                              src={item.image_url}
                              alt={item.name}
                              fill
                              className="object-cover transition-transform group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted flex items-center justify-center">
                              <ChefHat className="h-12 w-12 text-muted-foreground" />
                            </div>
                          )}
                          <div className="absolute top-2 left-2 flex gap-1">
                            {item.is_vegetarian && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <Leaf className="h-3 w-3 mr-1" />
                                Veg
                              </Badge>
                            )}
                            {item.is_spicy && (
                              <Badge variant="secondary" className="bg-red-100 text-red-800">
                                <Flame className="h-3 w-3 mr-1" />
                                Spicy
                              </Badge>
                            )}
                          </div>
                        </div>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold group-hover:text-primary transition-colors">
                              {item.name}
                            </h3>
                            {item.category && (
                              <Badge variant="outline" className="text-xs">
                                {item.category.name}
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                            {item.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-orange-500">
                              {formatPrice(item.price)}
                            </span>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-4 w-4 mr-1" />
                              {item.preparation_time} min
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-amber-500 p-8 md:p-12 text-white text-center"
          >
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Order?</h2>
              <p className="text-lg mb-8 text-white/90 max-w-md mx-auto">
                Browse our menu and get your favorite dishes delivered in minutes.
              </p>
              <Button asChild size="lg" variant="secondary" className="font-semibold">
                <Link href="/menu">
                  Start Your Order
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          </motion.div>
        </div>
      </section>
    </div>
  );
}
