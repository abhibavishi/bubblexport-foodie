export type UserRole = 'customer' | 'admin';
export type OrderStatus = 'placed' | 'preparing' | 'on_the_way' | 'delivered' | 'cancelled';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  is_spicy: boolean;
  is_featured: boolean;
  is_available: boolean;
  preparation_time: number;
  calories: number | null;
  created_at: string;
  updated_at: string;
  category?: Category;
  options?: MenuItemOption[];
}

export interface MenuItemOption {
  id: string;
  menu_item_id: string;
  name: string;
  type: 'single' | 'multiple';
  is_required: boolean;
  created_at: string;
  values?: MenuItemOptionValue[];
}

export interface MenuItemOptionValue {
  id: string;
  option_id: string;
  name: string;
  price_adjustment: number;
  is_default: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string | null;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  delivery_city: string | null;
  delivery_zip: string | null;
  delivery_instructions: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  estimated_delivery: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  options: SelectedOption[] | null;
  special_instructions: string | null;
  created_at: string;
}

export interface SelectedOption {
  optionName: string;
  valueName: string;
  priceAdjustment: number;
}

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: SelectedOption[];
  specialInstructions: string;
  totalPrice: number;
}

export interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  getSubtotal: () => number;
  getTax: () => number;
  getDeliveryFee: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}
