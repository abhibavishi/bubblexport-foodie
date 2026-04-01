-- FoodDash Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE user_role AS ENUM ('customer', 'admin');
CREATE TYPE order_status AS ENUM ('placed', 'preparing', 'on_the_way', 'delivered', 'cancelled');

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    role user_role DEFAULT 'customer',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories table
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image_url TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Menu items table
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url TEXT,
    is_vegetarian BOOLEAN DEFAULT false,
    is_vegan BOOLEAN DEFAULT false,
    is_gluten_free BOOLEAN DEFAULT false,
    is_spicy BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    is_available BOOLEAN DEFAULT true,
    preparation_time INTEGER DEFAULT 15, -- in minutes
    calories INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Menu item options (sizes, toppings, etc.)
CREATE TABLE menu_item_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- e.g., "Size", "Toppings"
    type TEXT NOT NULL, -- 'single' or 'multiple'
    is_required BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Menu item option values
CREATE TABLE menu_item_option_values (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    option_id UUID REFERENCES menu_item_options(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- e.g., "Small", "Medium", "Large"
    price_adjustment DECIMAL(10, 2) DEFAULT 0, -- additional cost
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    status order_status DEFAULT 'placed',
    subtotal DECIMAL(10, 2) NOT NULL,
    tax DECIMAL(10, 2) DEFAULT 0,
    delivery_fee DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(10, 2) NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_city TEXT,
    delivery_zip TEXT,
    delivery_instructions TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    estimated_delivery TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
    name TEXT NOT NULL, -- Store at time of order
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL, -- Store at time of order
    total_price DECIMAL(10, 2) NOT NULL,
    options JSONB, -- Store selected options
    special_instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_menu_items_featured ON menu_items(is_featured) WHERE is_featured = true;
CREATE INDEX idx_menu_items_available ON menu_items(is_available) WHERE is_available = true;
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_item_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_item_option_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Categories policies (public read, admin write)
CREATE POLICY "Anyone can view active categories"
    ON categories FOR SELECT
    USING (is_active = true);

CREATE POLICY "Admins can manage categories"
    ON categories FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Menu items policies (public read, admin write)
CREATE POLICY "Anyone can view available menu items"
    ON menu_items FOR SELECT
    USING (is_available = true);

CREATE POLICY "Admins can view all menu items"
    ON menu_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can manage menu items"
    ON menu_items FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Menu item options policies
CREATE POLICY "Anyone can view menu item options"
    ON menu_item_options FOR SELECT
    USING (true);

CREATE POLICY "Admins can manage menu item options"
    ON menu_item_options FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Menu item option values policies
CREATE POLICY "Anyone can view option values"
    ON menu_item_option_values FOR SELECT
    USING (true);

CREATE POLICY "Admins can manage option values"
    ON menu_item_option_values FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Orders policies
CREATE POLICY "Users can view their own orders"
    ON orders FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can create orders"
    ON orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admins can view all orders"
    ON orders FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can update orders"
    ON orders FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Order items policies
CREATE POLICY "Users can view their own order items"
    ON order_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM orders
            WHERE orders.id = order_items.order_id
            AND orders.user_id = auth.uid()
        )
    );

CREATE POLICY "Anyone can create order items"
    ON order_items FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admins can view all order items"
    ON order_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_categories_updated_at
    BEFORE UPDATE ON categories
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_menu_items_updated_at
    BEFORE UPDATE ON menu_items
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Seed data for categories
INSERT INTO categories (name, slug, description, sort_order) VALUES
    ('Appetizers', 'appetizers', 'Start your meal with our delicious appetizers', 1),
    ('Main Courses', 'main-courses', 'Hearty main dishes to satisfy your hunger', 2),
    ('Pizzas', 'pizzas', 'Hand-tossed pizzas with fresh ingredients', 3),
    ('Burgers', 'burgers', 'Juicy burgers made with premium beef', 4),
    ('Salads', 'salads', 'Fresh and healthy salad options', 5),
    ('Desserts', 'desserts', 'Sweet treats to end your meal', 6),
    ('Beverages', 'beverages', 'Refreshing drinks and smoothies', 7);

-- Seed data for menu items
INSERT INTO menu_items (category_id, name, slug, description, price, is_vegetarian, is_vegan, is_gluten_free, is_spicy, is_featured, preparation_time, calories, image_url) VALUES
    -- Appetizers
    ((SELECT id FROM categories WHERE slug = 'appetizers'), 'Garlic Bread', 'garlic-bread', 'Crispy bread topped with garlic butter and herbs', 6.99, true, false, false, false, false, 10, 280, 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=400'),
    ((SELECT id FROM categories WHERE slug = 'appetizers'), 'Buffalo Wings', 'buffalo-wings', 'Crispy chicken wings tossed in spicy buffalo sauce', 12.99, false, false, true, true, true, 15, 450, 'https://images.unsplash.com/photo-1608039829572-d3d0b12c4b9b?w=400'),
    ((SELECT id FROM categories WHERE slug = 'appetizers'), 'Mozzarella Sticks', 'mozzarella-sticks', 'Golden fried mozzarella served with marinara sauce', 9.99, true, false, false, false, false, 12, 350, 'https://images.unsplash.com/photo-1531749668029-2db88e4276c7?w=400'),
    ((SELECT id FROM categories WHERE slug = 'appetizers'), 'Nachos Supreme', 'nachos-supreme', 'Loaded nachos with cheese, jalape\u00f1os, and sour cream', 11.99, true, false, true, true, false, 10, 520, 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400'),

    -- Main Courses
    ((SELECT id FROM categories WHERE slug = 'main-courses'), 'Grilled Salmon', 'grilled-salmon', 'Fresh Atlantic salmon with lemon herb butter', 24.99, false, false, true, false, true, 25, 380, 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400'),
    ((SELECT id FROM categories WHERE slug = 'main-courses'), 'Chicken Alfredo', 'chicken-alfredo', 'Creamy fettuccine alfredo with grilled chicken', 18.99, false, false, false, false, true, 20, 650, 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?w=400'),
    ((SELECT id FROM categories WHERE slug = 'main-courses'), 'Ribeye Steak', 'ribeye-steak', '12oz USDA Prime ribeye cooked to perfection', 34.99, false, false, true, false, true, 30, 720, 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400'),
    ((SELECT id FROM categories WHERE slug = 'main-courses'), 'Vegetable Stir Fry', 'vegetable-stir-fry', 'Fresh vegetables wok-tossed in savory sauce', 14.99, true, true, true, false, false, 15, 280, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400'),

    -- Pizzas
    ((SELECT id FROM categories WHERE slug = 'pizzas'), 'Margherita Pizza', 'margherita-pizza', 'Classic pizza with fresh mozzarella and basil', 16.99, true, false, false, false, true, 20, 520, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400'),
    ((SELECT id FROM categories WHERE slug = 'pizzas'), 'Pepperoni Pizza', 'pepperoni-pizza', 'Loaded with premium pepperoni and cheese', 18.99, false, false, false, false, true, 20, 620, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400'),
    ((SELECT id FROM categories WHERE slug = 'pizzas'), 'BBQ Chicken Pizza', 'bbq-chicken-pizza', 'Grilled chicken, BBQ sauce, red onions, and cilantro', 19.99, false, false, false, false, false, 22, 580, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400'),
    ((SELECT id FROM categories WHERE slug = 'pizzas'), 'Veggie Supreme', 'veggie-supreme', 'Bell peppers, mushrooms, olives, and onions', 17.99, true, true, false, false, false, 20, 480, 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400'),

    -- Burgers
    ((SELECT id FROM categories WHERE slug = 'burgers'), 'Classic Cheeseburger', 'classic-cheeseburger', 'Angus beef patty with American cheese, lettuce, tomato', 14.99, false, false, false, false, true, 15, 650, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'),
    ((SELECT id FROM categories WHERE slug = 'burgers'), 'Bacon Deluxe', 'bacon-deluxe', 'Double patty with crispy bacon and special sauce', 18.99, false, false, false, false, true, 18, 920, 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400'),
    ((SELECT id FROM categories WHERE slug = 'burgers'), 'Mushroom Swiss', 'mushroom-swiss', 'Saut\u00e9ed mushrooms and melted Swiss cheese', 16.99, false, false, false, false, false, 15, 720, 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400'),
    ((SELECT id FROM categories WHERE slug = 'burgers'), 'Veggie Burger', 'veggie-burger', 'House-made plant-based patty with all the fixings', 15.99, true, true, false, false, false, 15, 480, 'https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400'),

    -- Salads
    ((SELECT id FROM categories WHERE slug = 'salads'), 'Caesar Salad', 'caesar-salad', 'Crisp romaine, parmesan, croutons, caesar dressing', 12.99, true, false, false, false, false, 8, 320, 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400'),
    ((SELECT id FROM categories WHERE slug = 'salads'), 'Greek Salad', 'greek-salad', 'Tomatoes, cucumbers, olives, feta, red onion', 13.99, true, false, true, false, false, 8, 280, 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400'),
    ((SELECT id FROM categories WHERE slug = 'salads'), 'Cobb Salad', 'cobb-salad', 'Grilled chicken, bacon, egg, avocado, blue cheese', 16.99, false, false, true, false, false, 10, 480, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400'),

    -- Desserts
    ((SELECT id FROM categories WHERE slug = 'desserts'), 'Chocolate Lava Cake', 'chocolate-lava-cake', 'Warm chocolate cake with molten center', 8.99, true, false, false, false, true, 12, 420, 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400'),
    ((SELECT id FROM categories WHERE slug = 'desserts'), 'New York Cheesecake', 'new-york-cheesecake', 'Classic creamy cheesecake with berry compote', 7.99, true, false, false, false, true, 5, 380, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400'),
    ((SELECT id FROM categories WHERE slug = 'desserts'), 'Tiramisu', 'tiramisu', 'Italian coffee-flavored layered dessert', 8.99, true, false, false, false, false, 5, 350, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400'),
    ((SELECT id FROM categories WHERE slug = 'desserts'), 'Ice Cream Sundae', 'ice-cream-sundae', 'Three scoops with hot fudge, whipped cream, cherry', 6.99, true, false, true, false, false, 5, 480, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400'),

    -- Beverages
    ((SELECT id FROM categories WHERE slug = 'beverages'), 'Fresh Lemonade', 'fresh-lemonade', 'House-made lemonade with fresh lemons', 4.99, true, true, true, false, false, 3, 120, 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400'),
    ((SELECT id FROM categories WHERE slug = 'beverages'), 'Iced Tea', 'iced-tea', 'Freshly brewed black tea served over ice', 3.99, true, true, true, false, false, 2, 5, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'),
    ((SELECT id FROM categories WHERE slug = 'beverages'), 'Mango Smoothie', 'mango-smoothie', 'Blended mango with yogurt and honey', 6.99, true, false, true, false, false, 5, 220, 'https://images.unsplash.com/photo-1623065422902-30a2d299ber2?w=400'),
    ((SELECT id FROM categories WHERE slug = 'beverages'), 'Espresso', 'espresso', 'Double shot of premium Italian espresso', 3.99, true, true, true, false, false, 3, 5, 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=400');

-- Add some menu item options
INSERT INTO menu_item_options (menu_item_id, name, type, is_required) VALUES
    ((SELECT id FROM menu_items WHERE slug = 'margherita-pizza'), 'Size', 'single', true),
    ((SELECT id FROM menu_items WHERE slug = 'pepperoni-pizza'), 'Size', 'single', true),
    ((SELECT id FROM menu_items WHERE slug = 'classic-cheeseburger'), 'Cooking', 'single', true),
    ((SELECT id FROM menu_items WHERE slug = 'ribeye-steak'), 'Cooking', 'single', true);

-- Add option values
INSERT INTO menu_item_option_values (option_id, name, price_adjustment, is_default) VALUES
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'margherita-pizza')), 'Small (10")', -2.00, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'margherita-pizza')), 'Medium (12")', 0, true),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'margherita-pizza')), 'Large (14")', 3.00, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'pepperoni-pizza')), 'Small (10")', -2.00, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'pepperoni-pizza')), 'Medium (12")', 0, true),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'pepperoni-pizza')), 'Large (14")', 3.00, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'classic-cheeseburger')), 'Rare', 0, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'classic-cheeseburger')), 'Medium Rare', 0, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'classic-cheeseburger')), 'Medium', 0, true),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'classic-cheeseburger')), 'Well Done', 0, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'ribeye-steak')), 'Rare', 0, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'ribeye-steak')), 'Medium Rare', 0, true),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'ribeye-steak')), 'Medium', 0, false),
    ((SELECT id FROM menu_item_options WHERE menu_item_id = (SELECT id FROM menu_items WHERE slug = 'ribeye-steak')), 'Well Done', 0, false);

-- Enable realtime for orders table
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
