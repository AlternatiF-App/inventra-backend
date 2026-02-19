-- ====================================================================
-- FIX TRANSACTION_LINES TABLE
-- Adds missing columns from BaseEntity
-- ====================================================================

DO $$
BEGIN
    -- id column (primary key)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'id'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN id UUID PRIMARY KEY DEFAULT gen_random_uuid();
    END IF;

    -- transaction_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'transaction_id'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN transaction_id UUID;
    END IF;

    -- product_id column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'product_id'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN product_id UUID;
    END IF;

    -- line_number column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'line_number'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN line_number INTEGER;
    END IF;

    -- quantity column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'quantity'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN quantity NUMERIC(10,2);
    END IF;

    -- unit_cost column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'unit_cost'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN unit_cost NUMERIC(10,2);
    END IF;

    -- total_cost column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'total_cost'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN total_cost NUMERIC(12,2);
    END IF;

    -- notes column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'notes'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN notes TEXT;
    END IF;

    -- created_at column (from BaseEntity)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'created_at'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    -- updated_at column (from BaseEntity)
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'transaction_lines' AND column_name = 'updated_at'
    ) THEN
        ALTER TABLE transaction_lines ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;

    RAISE NOTICE 'transaction_lines table - all columns added';
END $$;

-- Verify
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'transaction_lines'
ORDER BY ordinal_position;
