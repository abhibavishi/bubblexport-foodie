'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ChefHat,
  Leaf,
  Flame,
  WheatOff,
  Star,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';
import { MenuItem, Category } from '@/types';

const emptyItem: Partial<MenuItem> = {
  name: '',
  slug: '',
  description: '',
  price: 0,
  category_id: '',
  image_url: '',
  is_vegetarian: false,
  is_vegan: false,
  is_gluten_free: false,
  is_spicy: false,
  is_featured: false,
  is_available: true,
  preparation_time: 15,
  calories: undefined,
};

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    const supabase = createClient();

    const [itemsResult, categoriesResult] = await Promise.all([
      supabase
        .from('menu_items')
        .select('*, category:categories(*)')
        .order('name'),
      supabase.from('categories').select('*').order('sort_order'),
    ]);

    if (itemsResult.data) setItems(itemsResult.data);
    if (categoriesResult.data) setCategories(categoriesResult.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      categoryFilter === 'all' || item.category_id === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleSave = async () => {
    if (!editingItem) return;

    if (!editingItem.name?.trim()) {
      toast.error('Name is required');
      return;
    }
    if (!editingItem.price || editingItem.price <= 0) {
      toast.error('Valid price is required');
      return;
    }

    setSaving(true);
    const supabase = createClient();

    const itemData = {
      name: editingItem.name,
      slug: editingItem.slug || generateSlug(editingItem.name),
      description: editingItem.description || null,
      price: editingItem.price,
      category_id: editingItem.category_id || null,
      image_url: editingItem.image_url || null,
      is_vegetarian: editingItem.is_vegetarian || false,
      is_vegan: editingItem.is_vegan || false,
      is_gluten_free: editingItem.is_gluten_free || false,
      is_spicy: editingItem.is_spicy || false,
      is_featured: editingItem.is_featured || false,
      is_available: editingItem.is_available ?? true,
      preparation_time: editingItem.preparation_time || 15,
      calories: editingItem.calories || null,
    };

    let error;

    if (editingItem.id) {
      const result = await supabase
        .from('menu_items')
        .update(itemData)
        .eq('id', editingItem.id);
      error = result.error;
    } else {
      const result = await supabase.from('menu_items').insert(itemData);
      error = result.error;
    }

    if (error) {
      toast.error('Failed to save item');
      console.error(error);
    } else {
      toast.success(editingItem.id ? 'Item updated' : 'Item created');
      setEditingItem(null);
      fetchData();
    }

    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deletingItem) return;

    const supabase = createClient();
    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', deletingItem.id);

    if (error) {
      toast.error('Failed to delete item');
    } else {
      toast.success('Item deleted');
      fetchData();
    }

    setDeletingItem(null);
  };

  const toggleAvailability = async (item: MenuItem) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('menu_items')
      .update({ is_available: !item.is_available })
      .eq('id', item.id);

    if (error) {
      toast.error('Failed to update availability');
    } else {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_available: !i.is_available } : i
        )
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex flex-1 gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search menu items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setEditingItem(emptyItem)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      {/* Items Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <Card key={i}>
                <Skeleton className="aspect-video" />
                <CardContent className="p-4">
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))
          ) : filteredItems.length === 0 ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              No menu items found
            </div>
          ) : (
            filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <Card className={!item.is_available ? 'opacity-60' : ''}>
                  <div className="relative aspect-video overflow-hidden">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center">
                        <ChefHat className="h-10 w-10 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute top-2 left-2 flex gap-1">
                      {item.is_vegetarian && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <Leaf className="h-3 w-3" />
                        </Badge>
                      )}
                      {item.is_spicy && (
                        <Badge variant="secondary" className="bg-red-100 text-red-800">
                          <Flame className="h-3 w-3" />
                        </Badge>
                      )}
                      {item.is_gluten_free && (
                        <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                          <WheatOff className="h-3 w-3" />
                        </Badge>
                      )}
                      {item.is_featured && (
                        <Badge className="bg-orange-500">
                          <Star className="h-3 w-3" />
                        </Badge>
                      )}
                    </div>
                    {!item.is_available && (
                      <Badge className="absolute top-2 right-2 bg-gray-900">
                        Unavailable
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold line-clamp-1">{item.name}</h3>
                      <span className="font-bold text-orange-500 shrink-0 ml-2">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    {item.category && (
                      <p className="text-xs text-muted-foreground mb-2">{item.category.name}</p>
                    )}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1">
                        <Switch
                          checked={item.is_available}
                          onCheckedChange={() => toggleAvailability(item)}
                        />
                        <span className="text-xs text-muted-foreground">Available</span>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingItem(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeletingItem(item)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingItem?.id ? 'Edit Menu Item' : 'Add Menu Item'}
            </DialogTitle>
            <DialogDescription>
              Fill in the details for this menu item
            </DialogDescription>
          </DialogHeader>

          {editingItem && (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4 pr-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={editingItem.name || ''}
                      onChange={(e) =>
                        setEditingItem((prev) => ({
                          ...prev!,
                          name: e.target.value,
                          slug: generateSlug(e.target.value),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Price *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={editingItem.price || ''}
                      onChange={(e) =>
                        setEditingItem((prev) => ({
                          ...prev!,
                          price: parseFloat(e.target.value) || 0,
                        }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={editingItem.description || ''}
                    onChange={(e) =>
                      setEditingItem((prev) => ({
                        ...prev!,
                        description: e.target.value,
                      }))
                    }
                    rows={3}
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={editingItem.category_id || ''}
                      onValueChange={(v) =>
                        setEditingItem((prev) => ({ ...prev!, category_id: v }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="image_url">Image URL</Label>
                    <Input
                      id="image_url"
                      value={editingItem.image_url || ''}
                      onChange={(e) =>
                        setEditingItem((prev) => ({
                          ...prev!,
                          image_url: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="prep_time">Prep Time (minutes)</Label>
                    <Input
                      id="prep_time"
                      type="number"
                      value={editingItem.preparation_time || ''}
                      onChange={(e) =>
                        setEditingItem((prev) => ({
                          ...prev!,
                          preparation_time: parseInt(e.target.value) || 15,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="calories">Calories</Label>
                    <Input
                      id="calories"
                      type="number"
                      value={editingItem.calories || ''}
                      onChange={(e) =>
                        setEditingItem((prev) => ({
                          ...prev!,
                          calories: parseInt(e.target.value) || undefined,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                  <div className="flex items-center gap-2">
                    <Switch
                      id="vegetarian"
                      checked={editingItem.is_vegetarian || false}
                      onCheckedChange={(checked) =>
                        setEditingItem((prev) => ({ ...prev!, is_vegetarian: checked }))
                      }
                    />
                    <Label htmlFor="vegetarian">Vegetarian</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="vegan"
                      checked={editingItem.is_vegan || false}
                      onCheckedChange={(checked) =>
                        setEditingItem((prev) => ({ ...prev!, is_vegan: checked }))
                      }
                    />
                    <Label htmlFor="vegan">Vegan</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="gluten_free"
                      checked={editingItem.is_gluten_free || false}
                      onCheckedChange={(checked) =>
                        setEditingItem((prev) => ({ ...prev!, is_gluten_free: checked }))
                      }
                    />
                    <Label htmlFor="gluten_free">Gluten Free</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="spicy"
                      checked={editingItem.is_spicy || false}
                      onCheckedChange={(checked) =>
                        setEditingItem((prev) => ({ ...prev!, is_spicy: checked }))
                      }
                    />
                    <Label htmlFor="spicy">Spicy</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="featured"
                      checked={editingItem.is_featured || false}
                      onCheckedChange={(checked) =>
                        setEditingItem((prev) => ({ ...prev!, is_featured: checked }))
                      }
                    />
                    <Label htmlFor="featured">Featured</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="available"
                      checked={editingItem.is_available ?? true}
                      onCheckedChange={(checked) =>
                        setEditingItem((prev) => ({ ...prev!, is_available: checked }))
                      }
                    />
                    <Label htmlFor="available">Available</Label>
                  </div>
                </div>
              </div>
            </ScrollArea>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingItem?.id ? 'Save Changes' : 'Create Item'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingItem} onOpenChange={() => setDeletingItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Menu Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deletingItem?.name}&quot;? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
