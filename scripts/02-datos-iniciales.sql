-- Script para insertar datos iniciales
USE sistema_inventario;

-- Insertar usuario administrador por defecto
-- Password: admin123 (encriptado con bcrypt)
INSERT INTO usuarios (nombre, email, password, rol) VALUES
('Administrador', 'admin@sistema.com', 'admin123', 'administrador'),
('Vendedor Demo', 'vendedor@sistema.com', 'vendedor123', 'vendedor');

-- Insertar categorías de ejemplo
INSERT INTO categorias (nombre, descripcion) VALUES
('Electrónica', 'Productos electrónicos y tecnología'),
('Alimentos', 'Productos alimenticios'),
('Ropa', 'Prendas de vestir'),
('Hogar', 'Artículos para el hogar'),
('Oficina', 'Suministros de oficina');

-- Insertar proveedores de ejemplo
INSERT INTO proveedores (nombre, contacto, telefono, email, direccion, calificacion) VALUES
('Tech Solutions SA', 'Juan Pérez', '555-0001', 'contacto@techsolutions.com', 'Av. Principal 123', 4.5),
('Distribuidora Global', 'María García', '555-0002', 'ventas@distglobal.com', 'Calle Comercio 456', 4.8),
('Importadora Nacional', 'Carlos López', '555-0003', 'info@impnacional.com', 'Zona Industrial 789', 4.2);

-- Insertar productos de ejemplo
INSERT INTO productos (codigo, nombre, descripcion, categoria_id, precio_compra, precio_venta, iva, stock_actual, stock_minimo) VALUES
('PROD001', 'Laptop HP 15"', 'Laptop HP 15 pulgadas, 8GB RAM, 256GB SSD', 1, 450.00, 650.00, 19, 10, 3),
('PROD002', 'Mouse Inalámbrico', 'Mouse inalámbrico ergonómico', 1, 8.00, 15.00, 19, 50, 10),
('PROD003', 'Teclado Mecánico', 'Teclado mecánico RGB', 1, 35.00, 60.00, 19, 25, 5),
('PROD004', 'Monitor 24"', 'Monitor LED 24 pulgadas Full HD', 1, 120.00, 180.00, 19, 15, 3),
('PROD005', 'Resma Papel A4', 'Resma de papel tamaño carta 500 hojas', 5, 3.50, 6.00, 19, 100, 20);

-- Relacionar productos con proveedores
INSERT INTO proveedor_productos (proveedor_id, producto_id, precio_proveedor) VALUES
(1, 1, 450.00),
(1, 2, 8.00),
(1, 3, 35.00),
(1, 4, 120.00),
(2, 2, 7.50),
(2, 3, 33.00),
(3, 5, 3.50);

-- Insertar clientes de ejemplo
INSERT INTO clientes (nombre, email, telefono, direccion, nit) VALUES
('Cliente General', 'general@email.com', '555-1001', 'Ciudad', 'CF'),
('Empresa ABC SA', 'contacto@abc.com', '555-1002', 'Av. Empresarial 100', '123456789-0'),
('Juan Martínez', 'juan@email.com', '555-1003', 'Colonia Centro', '987654321-1');
