-- E-Commerce Database Schema for PostgreSQL (Neon)

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    stock_quantity INT DEFAULT 100,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_email VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    stripe_payment_intent_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indices for better query performance
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_stripe_payment_intent ON orders(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

-- Insert sample products
INSERT INTO products (name, description, price, image_url, stock_quantity) VALUES
('Luxury Watch', 'Swiss-made luxury timepiece with precision movement', 2499.99, '/products/watch.jpg', 15),
('Designer Handbag', 'Premium Italian leather handbag with signature styling', 1899.99, '/products/handbag.jpg', 20),
('Premium Sunglasses', 'UV-protected designer sunglasses with crystal lenses', 599.99, '/products/sunglasses.jpg', 30),
('Gold Necklace', '18K gold necklace with diamond accents', 3499.99, '/products/necklace.jpg', 10),
('Silk Scarf', 'Hand-painted Italian silk scarf', 299.99, '/products/scarf.jpg', 50)
ON CONFLICT DO NOTHING;
