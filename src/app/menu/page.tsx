'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChefHat, Leaf, Flame, WheatOff, Clock, Filter, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';
import { MenuItem, Category } from '@/types';

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

function MenuPageContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam || 'all');
  const [filters, setFilters] = useState({
    vegetarian: false,
    vegan: false,
    glutenFree: false,
    spicy: false,
  });

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();

      const [itemsResult, categoriesResult] = await Promise.all([
        supabase
          .from('menu_items')
          .select('*, category:categories(*)')
          .eq('is_available', true)
          .order('name'),
        supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
      ]);

      if (itemsResult.data) setMenuItems(itemsResult.data);
      if (categoriesResult.data) setCategories(categoriesResult.data);
      setLoading(false);
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      // Category filter
      if (selectedCategory !== 'all') {
        if (item.category?.slug !== selectedCategory) return false;
      }

      // Dietary filters
      if (filters.vegetarian && !item.is_vegetarian) return false;
      if (filters.vegan && !item.is_vegan) return false;
      if (filters.glutenFree && !item.is_gluten_free) return false;
      if (filters.spicy && !item.is_spicy) return false;

      return true;
    });
  }, [menuItems, searchQuery, selectedCategory, filters]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const clearFilters = () => {
    setFilters({
      vegetarian: false,
      vegan: false,
      glutenFree: false,
      spicy: false,
    });
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Our Menu</h1>
        <p className="text-muted-foreground">
          Browse our selection of delicious dishes made with fresh ingredients
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setSearchQuery('')}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Dietary Preferences</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={filters.vegetarian}
              onCheckedChange={(checked) =>
                setFilters((prev) => ({ ...prev, vegetarian: checked }))
              }
            >
              <Leaf className="mr-2 h-4 w-4 text-green-600" />
              Vegetarian
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.vegan}
              onCheckedChange={(checked) => setFilters((prev) => ({ ...prev, vegan: checked }))}
            >
              <Leaf className="mr-2 h-4 w-4 text-green-600" />
              Vegan
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.glutenFree}
              onCheckedChange={(checked) =>
                setFilters((prev) => ({ ...prev, glutenFree: checked }))
              }
            >
              <WheatOff className="mr-2 h-4 w-4 text-amber-600" />
              Gluten Free
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={filters.spicy}
              onCheckedChange={(checked) => setFilters((prev) => ({ ...prev, spicy: checked }))}
            >
              <Flame className="mr-2 h-4 w-4 text-red-600" />
              Spicy
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {(searchQuery || activeFilterCount > 0 || selectedCategory !== 'all') && (
          <Button variant="ghost" onClick={clearFilters}>
            Clear All
          </Button>
        )}
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-8">
        <TabsList className="flex-wrap h-auto gap-2 bg-transparent p-0">
          <TabsTrigger
            value="all"
            className="data-[state=active]:bg-orange-500 data-[state=active]:text-white"
          >
            All
          </TabsTrigger>
          {loading
            ? Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-24 rounded-md" />
              ))
            : categories.map((category) => (
                <TabsTrigger
                  key={category.id}
                  value={category.slug}
                  className="data-[state=active]:bg-orange-500 data-[state=active]:text-white"
                >
                  {category.name}
                </TabsTrigger>
              ))}
        </TabsList>
      </Tabs>

      {/* Results count */}
      <p className="text-sm text-muted-foreground mb-4">
        {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
      </p>

      {/* Menu Grid */}
      <AnimatePresence mode="popLayout">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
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
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <ChefHat className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search or filter criteria
            </p>
            <Button onClick={clearFilters}>Clear Filters</Button>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <Link href={`/menu/${item.slug}`}>
                  <Card className="group overflow-hidden hover:shadow-lg transition-shadow h-full">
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
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        {item.is_vegetarian && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                            <Leaf className="h-3 w-3 mr-1" />
                            Veg
                          </Badge>
                        )}
                        {item.is_vegan && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                            Vegan
                          </Badge>
                        )}
                        {item.is_gluten_free && (
                          <Badge variant="secondary" className="bg-amber-100 text-amber-800 text-xs">
                            <WheatOff className="h-3 w-3 mr-1" />
                            GF
                          </Badge>
                        )}
                        {item.is_spicy && (
                          <Badge variant="secondary" className="bg-red-100 text-red-800 text-xs">
                            <Flame className="h-3 w-3 mr-1" />
                            Spicy
                          </Badge>
                        )}
                      </div>
                      {item.is_featured && (
                        <Badge className="absolute top-2 right-2 bg-orange-500">Featured</Badge>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-1">
                          {item.name}
                        </h3>
                      </div>
                      {item.category && (
                        <p className="text-xs text-muted-foreground mb-2">{item.category.name}</p>
                      )}
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3 min-h-[2.5rem]">
                        {item.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-orange-500">
                          {formatPrice(item.price)}
                        </span>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Clock className="h-3 w-3 mr-1" />
                          {item.preparation_time} min
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-48 mb-4" />
          <Skeleton className="h-6 w-96 mb-8" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="aspect-video w-full" />
                <CardContent className="p-4">
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      }
    >
      <MenuPageContent />
    </Suspense>
  );
}
