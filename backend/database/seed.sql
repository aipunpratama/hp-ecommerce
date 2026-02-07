USE hp_ecommerce;

-- Admin (password: Admin@123)
INSERT INTO users (name, email, password, role) VALUES
('Admin Toko HP', 'admin@tokoHP.com',
 '$2b$12$LJ3m4ys3Lk0TSwHgFJP8kuCjfMPOcKBIORtcODe/jFBjOqMzSK9QK', 'admin');

-- Customer (password: Customer@123)
INSERT INTO users (name, email, password, role) VALUES
('Budi Santoso', 'budi@email.com',
 '$2b$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'customer');

-- 5 Produk HP
INSERT INTO products (name, brand, description, price, stock, ram, storage) VALUES
('iPhone 15 Pro Max', 'Apple', 'Chip A17 Pro, Camera 48MP', 21499000, 15, '8GB', '256GB'),
('Samsung Galaxy S24 Ultra', 'Samsung', 'Snapdragon 8 Gen 3, S-Pen', 19999000, 20, '12GB', '512GB'),
('Xiaomi 14 Pro', 'Xiaomi', 'Snapdragon 8 Gen 3, Leica', 10999000, 30, '12GB', '256GB'),
('OPPO Find X7 Ultra', 'OPPO', 'Dimensity 9300, Hasselblad', 15499000, 12, '16GB', '512GB'),
('Realme GT 5 Pro', 'Realme', 'Snapdragon 8 Gen 3, IMX890', 7999000, 25, '8GB', '256GB');