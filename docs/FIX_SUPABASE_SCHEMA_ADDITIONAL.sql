-- ====================================================================
-- ADDITIONAL SUPABASE SCHEMA FIX
-- Based on actual errors from backend
-- ====================================================================

-- ------------------------------------------------------------
-- WAREHOUSES TABLE - Add ALL missing columns
-- ------------------------------------------------------------
DO $$
BEGIN
    -- name column (if missing)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'name'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN name VARCHAR(255);
    END IF;

    -- code column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'code'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN code VARCHAR(50);
    END IF;

    -- address column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'address'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN address TEXT;
    END IF;

    -- city column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'city'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN city VARCHAR(100);
    END IF;

    -- state column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'state'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN state VARCHAR(100);
    END IF;

    -- postal_code column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'postal_code'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN postal_code VARCHAR(20);
    END IF;

    -- country column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'country'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN country VARCHAR(100) DEFAULT 'Indonesia';
    END IF;

    -- is_active column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'is_active'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN is_active BOOLEAN DEFAULT true;
    END IF;

    -- manager_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'manager_id'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN manager_id UUID;
    END IF;

    -- created_at column (if missing)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    -- updated_at column (if missing)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'warehouses' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE warehouses ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    RAISE NOTICE 'Warehouses table - all columns added';
END $$;

-- ------------------------------------------------------------
-- TRANSACTIONS TABLE - Add missing columns
-- ------------------------------------------------------------
DO $$
BEGIN
    -- id column (if missing - primary key)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'id'
    ) THEN
        ALTER TABLE transactions ADD COLUMN id UUID PRIMARY KEY DEFAULT gen_random_uuid();
    END IF;

    -- transaction_number column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'transaction_number'
    ) THEN
        ALTER TABLE transactions ADD COLUMN transaction_number VARCHAR(50);
    END IF;

    -- type column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'type'
    ) THEN
        ALTER TABLE transactions ADD COLUMN type VARCHAR(50);
    END IF;

    -- status column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'status'
    ) THEN
        ALTER TABLE transactions ADD COLUMN status VARCHAR(50) DEFAULT 'draft';
    END IF;

    -- transaction_date column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'transaction_date'
    ) THEN
        ALTER TABLE transactions ADD COLUMN transaction_date DATE;
    END IF;

    -- notes column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'notes'
    ) THEN
        ALTER TABLE transactions ADD COLUMN notes TEXT;
    END IF;

    -- warehouse_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'warehouse_id'
    ) THEN
        ALTER TABLE transactions ADD COLUMN warehouse_id UUID;
    END IF;

    -- created_by_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'created_by_id'
    ) THEN
        ALTER TABLE transactions ADD COLUMN created_by_id UUID;
    END IF;

    -- created_at column (if missing)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE transactions ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    -- updated_at column (if missing)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transactions' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE transactions ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    RAISE NOTICE 'Transactions table - all columns added';
END $$;

-- ------------------------------------------------------------
-- PRODUCT_STOCKS TABLE - Add missing columns
-- ------------------------------------------------------------
DO $$
BEGIN
    -- id column (if missing)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'id'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN id UUID PRIMARY KEY DEFAULT gen_random_uuid();
    END IF;

    -- product_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'product_id'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN product_id UUID;
    END IF;

    -- warehouse_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'warehouse_id'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN warehouse_id UUID;
    END IF;

    -- quantity_on_hand column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'quantity_on_hand'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN quantity_on_hand INTEGER DEFAULT 0;
    END IF;

    -- quantity_reserved column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'quantity_reserved'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN quantity_reserved INTEGER DEFAULT 0;
    END IF;

    -- quantity_available column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'quantity_available'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN quantity_available INTEGER DEFAULT 0;
    END IF;

    -- reorder_level column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'reorder_level'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN reorder_level INTEGER DEFAULT 10;
    END IF;

    -- reorder_quantity column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'reorder_quantity'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN reorder_quantity INTEGER DEFAULT 50;
    END IF;

    -- last_stock_update column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'last_stock_update'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN last_stock_update TIMESTAMP WITH TIME ZONE;
    END IF;

    -- created_at column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    -- updated_at column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'product_stocks' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE product_stocks ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    RAISE NOTICE 'Product_stocks table - all columns added';
END $$;

-- ------------------------------------------------------------
-- VERIFICATION - Show all tables with their columns
-- ------------------------------------------------------------
SELECT
    t.table_name,
    COUNT(*) as column_count,
    STRING_AGG(c.column_name, ', ' ORDER BY c.ordinal_position) as columns
FROM information_schema.tables t
JOIN information_schema.columns c ON c.table_name = t.table_name
WHERE t.table_schema = 'public'
  AND t.table_name IN ('products', 'warehouses', 'transactions', 'transaction_lines', 'product_stocks', 'categories')
GROUP BY t.table_name
ORDER BY t.table_name;
