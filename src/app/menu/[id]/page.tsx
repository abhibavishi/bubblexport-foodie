'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Minus, Plus, ChefHat, Leaf, Flame, WheatOff, Clock, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';
import { useCartStore } from '@/store/cart';
import { MenuItem, MenuItemOption, SelectedOption } from '@/types';

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem, openCart } = useCartStore();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [specialInstructions, setSpecialInstructions] = useState('');

  useEffect(() => {
    const fetchItem = async () => {
      const supabase = createClient();

      const { data: menuItem } = await supabase
        .from('menu_items')
        .select(
          `
          *,
          category:categories(*),
          options:menu_item_options(
            *,
            values:menu_item_option_values(*)
          )
        `
        )
        .eq('slug', params.id)
        .single();

      if (menuItem) {
        setItem(menuItem);
        // Set default options
        const defaults: Record<string, string> = {};
        menuItem.options?.forEach((option: MenuItemOption) => {
          const defaultValue = option.values?.find((v) => v.is_default);
          if (defaultValue) {
            defaults[option.id] = defaultValue.id;
          } else if (option.values && option.values.length > 0) {
            defaults[option.id] = option.values[0].id;
          }
        });
        setSelectedOptions(defaults);
      }
      setLoading(false);
    };

    if (params.id) {
      fetchItem();
    }
  }, [params.id]);

  const calculateTotalPrice = () => {
    if (!item) return 0;

    let price = item.price;

    // Add option price adjustments
    item.options?.forEach((option) => {
      const selectedValueId = selectedOptions[option.id];
      const selectedValue = option.values?.find((v) => v.id === selectedValueId);
      if (selectedValue) {
        price += selectedValue.price_adjustment;
      }
    });

    return price * quantity;
  };

  const handleAddToCart = () => {
    if (!item) return;

    const selectedOpts: SelectedOption[] = [];

    item.options?.forEach((option) => {
      const selectedValueId = selectedOptions[option.id];
      const selectedValue = option.values?.find((v) => v.id === selectedValueId);
      if (selectedValue) {
        selectedOpts.push({
          optionName: option.name,
          valueName: selectedValue.name,
          priceAdjustment: selectedValue.price_adjustment,
        });
      }
    });

    addItem({
      menuItem: item,
      quantity,
      selectedOptions: selectedOpts,
      specialInstructions,
      totalPrice: calculateTotalPrice(),
    });

    toast.success(`${item.name} added to cart`, {
      description: `${quantity} x ${formatPrice(calculateTotalPrice())}`,
      action: {
        label: 'View Cart',
        onClick: () => openCart(),
      },
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ChefHat className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Item Not Found</h1>
        <p className="text-muted-foreground mb-4">
          The menu item you&apos;re looking for doesn&apos;t exist.
        </p>
        <Button asChild>
          <Link href="/menu">Back to Menu</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button variant="ghost" className="mb-6" onClick={() => router.back()}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative aspect-square rounded-2xl overflow-hidden bg-muted"
        >
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ChefHat className="h-24 w-24 text-muted-foreground" />
            </div>
          )}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {item.is_vegetarian && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Leaf className="h-3 w-3 mr-1" />
                Vegetarian
              </Badge>
            )}
            {item.is_vegan && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Vegan
              </Badge>
            )}
            {item.is_gluten_free && (
              <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                <WheatOff className="h-3 w-3 mr-1" />
                Gluten Free
              </Badge>
            )}
            {item.is_spicy && (
              <Badge variant="secondary" className="bg-red-100 text-red-800">
                <Flame className="h-3 w-3 mr-1" />
                Spicy
              </Badge>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div>
            {item.category && (
              <Badge variant="outline" className="mb-2">
                {item.category.name}
              </Badge>
            )}
            <h1 className="text-3xl font-bold mb-2">{item.name}</h1>
            <p className="text-2xl font-bold text-orange-500">{formatPrice(item.price)}</p>
          </div>

          <p className="text-muted-foreground">{item.description}</p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {item.preparation_time} min prep time
            </div>
            {item.calories && <div>{item.calories} cal</div>}
          </div>

          <Separator />

          {/* Options */}
          {item.options && item.options.length > 0 && (
            <div className="space-y-6">
              {item.options.map((option) => (
                <div key={option.id}>
                  <Label className="text-base font-semibold mb-3 block">
                    {option.name}
                    {option.is_required && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </Label>
                  <RadioGroup
                    value={selectedOptions[option.id]}
                    onValueChange={(value) =>
                      setSelectedOptions((prev) => ({ ...prev, [option.id]: value }))
                    }
                  >
                    <div className="grid gap-2">
                      {option.values?.map((value) => (
                        <div
                          key={value.id}
                          className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                        >
                          <RadioGroupItem value={value.id} id={value.id} />
                          <Label
                            htmlFor={value.id}
                            className="flex-1 cursor-pointer flex justify-between"
                          >
                            <span>{value.name}</span>
                            {value.price_adjustment !== 0 && (
                              <span className="text-muted-foreground">
                                {value.price_adjustment > 0 ? '+' : ''}
                                {formatPrice(value.price_adjustment)}
                              </span>
                            )}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              ))}
            </div>
          )}

          {/* Special Instructions */}
          <div>
            <Label htmlFor="instructions" className="text-base font-semibold mb-3 block">
              Special Instructions
            </Label>
            <Textarea
              id="instructions"
              placeholder="Any allergies or special requests? Let us know..."
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              className="resize-none"
              rows={3}
            />
          </div>

          <Separator />

          {/* Quantity and Add to Cart */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="font-medium">Quantity</span>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-8 text-center font-semibold">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Button className="w-full" size="lg" onClick={handleAddToCart}>
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart - {formatPrice(calculateTotalPrice())}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
