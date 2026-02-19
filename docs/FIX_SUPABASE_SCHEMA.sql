-- ====================================================================
-- SUPABASE SCHEMA FIX SCRIPT FOR INVENTRA BACKEND
-- ====================================================================
-- Run this in your Supabase SQL Editor
-- This script adds missing columns to match backend TypeORM entities
-- ====================================================================

-- ------------------------------------------------------------
-- 1. FIX PRODUCTS TABLE
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Add barcode column (nullable)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'products' AND column_name = 'barcode'
    ) THEN
        ALTER TABLE products ADD COLUMN barcode VARCHAR(50);
    END IF;

    -- Add image_url column (nullable) if not exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'products' AND column_name = 'image_url'
    ) THEN
        ALTER TABLE products ADD COLUMN image_url TEXT;
    END IF;

    -- Add low_stock_threshold column with default value
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'products' AND column_name = 'low_stock_threshold'
    ) THEN
        ALTER TABLE products ADD COLUMN low_stock_threshold INTEGER DEFAULT 10;
    END IF;

    -- Ensure status column exists with correct enum values
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'products' AND column_name = 'status'
    ) THEN
        ALTER TABLE products ADD COLUMN status VARCHAR(20) DEFAULT 'active';
    END IF;

    RAISE NOTICE 'Products table columns added/verified';
END $$;

-- Verify products table
SELECT 'products' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- ------------------------------------------------------------
-- 2. FIX WAREHOUSES TABLE
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Add code column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'code'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN code VARCHAR(50);
    END IF;

    -- Add manager_id column (nullable)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'manager_id'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN manager_id UUID;
    END IF;

    -- Add postal_code column (nullable)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'postal_code'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN postal_code VARCHAR(20);
    END IF;

    -- Add country column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'country'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN country VARCHAR(100) DEFAULT 'USA';
    END IF;

    -- Add is_active column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'is_active'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN is_active BOOLEAN DEFAULT true;
    END IF;

    RAISE NOTICE 'Warehouses table columns added/verified';
END $$;

-- Verify warehouses table
SELECT 'warehouses' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'warehouses'
ORDER BY ordinal_position;

-- ------------------------------------------------------------
-- 3. FIX TRANSACTIONS TABLE
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Add transaction_number column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'transaction_number'
    ) THEN
        ALTER TABLE transactions ADD COLUMN transaction_number VARCHAR(50);
    END IF;

    -- Add transaction_date column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'transaction_date'
    ) THEN
        ALTER TABLE transactions ADD COLUMN transaction_date DATE;
    END IF;

    -- Add notes column (nullable)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'notes'
    ) THEN
        ALTER TABLE transactions ADD COLUMN notes TEXT;
    END IF;

    -- Add created_by_id column (snake_case to match backend)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'created_by_id'
    ) THEN
        ALTER TABLE transactions ADD COLUMN created_by_id UUID;
    END IF;

    RAISE NOTICE 'Transactions table columns added/verified';
END $$;

-- Verify transactions table
SELECT 'transactions' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'transactions'
ORDER BY ordinal_position;

-- ------------------------------------------------------------
-- 4. FIX TRANSACTION_LINES TABLE
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Add line_number column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'line_number'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN line_number INTEGER;
    END IF;

    -- Add unit_cost column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'unit_cost'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN unit_cost DECIMAL(10,2);
    END IF;

    -- Add total_cost column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'total_cost'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN total_cost DECIMAL(12,2);
    END IF;

    -- Add notes column (nullable)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'notes'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN notes TEXT;
    END IF;

    RAISE NOTICE 'Transaction_lines table columns added/verified';
END $$;

-- Verify transaction_lines table
SELECT 'transaction_lines' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'transaction_lines'
ORDER BY ordinal_position;

-- ------------------------------------------------------------
-- 5. FIX PRODUCT_STOCKS TABLE
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Add quantity_on_hand column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'quantity_on_hand'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN quantity_on_hand INTEGER DEFAULT 0;
    END IF;

    -- Add quantity_reserved column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'quantity_reserved'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN quantity_reserved INTEGER DEFAULT 0;
    END IF;

    -- Add quantity_available column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'quantity_available'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN quantity_available INTEGER DEFAULT 0;
    END IF;

    -- Add reorder_level column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'reorder_level'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN reorder_level INTEGER DEFAULT 10;
    END IF;

    -- Add reorder_quantity column with default
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'reorder_quantity'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN reorder_quantity INTEGER DEFAULT 50;
    END IF;

    -- Add last_stock_update column (nullable)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'last_stock_update'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN last_stock_update TIMESTAMP WITH TIME ZONE;
    END IF;

    RAISE NOTICE 'Product_stocks table columns added/verified';
END $$;

-- Verify product_stocks table
SELECT 'product_stocks' as table_name, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'product_stocks'
ORDER BY ordinal_position;

-- ------------------------------------------------------------
-- 6. CREATE ENUM TYPES (if not exists)
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Create product_status enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'product_status') THEN
        CREATE TYPE product_status AS ENUM ('active', 'inactive', 'discontinued');
    END IF;

    -- Create transaction_type enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_type') THEN
        CREATE TYPE transaction_type AS ENUM ('stock_in', 'stock_out', 'transfer', 'adjustment');
    END IF;

    -- Create transaction_status enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_status') THEN
        CREATE TYPE transaction_status AS ENUM ('draft', 'pending', 'completed', 'cancelled');
    END IF;

    RAISE NOTICE 'Enum types created/verified';
END $$;

-- ------------------------------------------------------------
-- 7. CREATE UNIQUE CONSTRAINTS
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Add unique constraint for product_stocks (product_id, warehouse_id)
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'product_stocks_product_id_warehouse_id_key'
    ) THEN
        ALTER TABLE product_stocks
        ADD CONSTRAINT product_stocks_product_id_warehouse_id_key
        UNIQUE (product_id, warehouse_id);
    END IF;

    RAISE NOTICE 'Unique constraints created/verified';
END $$;

-- ------------------------------------------------------------
-- 8. CREATE INDEXES FOR PERFORMANCE
-- ------------------------------------------------------------
DO $$
BEGIN
    -- Products indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'products_sku_idx') THEN
        CREATE INDEX products_sku_idx ON products(sku);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'products_category_id_idx') THEN
        CREATE INDEX products_category_id_idx ON products(category_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'products_status_idx') THEN
        CREATE INDEX products_status_idx ON products(status);
    END IF;

    -- Warehouses indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'warehouses_code_idx') THEN
        CREATE INDEX warehouses_code_idx ON warehouses(code);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'warehouses_manager_id_idx') THEN
        CREATE INDEX warehouses_manager_id_idx ON warehouses(manager_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'warehouses_is_active_idx') THEN
        CREATE INDEX warehouses_is_active_idx ON warehouses(is_active);
    END IF;

    -- Transactions indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transactions_warehouse_id_idx') THEN
        CREATE INDEX transactions_warehouse_id_idx ON transactions(warehouse_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transactions_created_by_id_idx') THEN
        CREATE INDEX transactions_created_by_id_idx ON transactions(created_by_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transactions_transaction_date_idx') THEN
        CREATE INDEX transactions_transaction_date_idx ON transactions(transaction_date);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transactions_type_idx') THEN
        CREATE INDEX transactions_type_idx ON transactions(type);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transactions_status_idx') THEN
        CREATE INDEX transactions_status_idx ON transactions(status);
    END IF;

    -- Transaction_lines indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transaction_lines_transaction_id_idx') THEN
        CREATE INDEX transaction_lines_transaction_id_idx ON transaction_lines(transaction_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'transaction_lines_product_id_idx') THEN
        CREATE INDEX transaction_lines_product_id_idx ON transaction_lines(product_id);
    END IF;

    -- Product_stocks indexes
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'product_stocks_warehouse_id_idx') THEN
        CREATE INDEX product_stocks_warehouse_id_idx ON product_stocks(warehouse_id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'product_stocks_product_id_idx') THEN
        CREATE INDEX product_stocks_product_id_idx ON product_stocks(product_id);
    END IF;

    RAISE NOTICE 'Indexes created/verified';
END $$;

-- ------------------------------------------------------------
-- VERIFICATION QUERY - SHOW ALL TABLES WITH COLUMNS
-- ------------------------------------------------------------
SELECT
    t.table_name,
    COUNT(*) as column_count,
    STRING_AGG(c.column_name, ', ' ORDER BY c.ordinal_position) as columns
FROM information_schema.tables t
JOIN information_schema.columns c ON c.table_name = t.table_name
WHERE t.table_schema = 'public'
  AND t.table_name IN ('products', 'warehouses', 'transactions', 'transaction_lines', 'product_stocks')
GROUP BY t.table_name
ORDER BY t.table_name;

-- ====================================================================
-- END OF SCRIPT
-- ====================================================================
