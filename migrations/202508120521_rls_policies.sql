-- Step 1: Create namespace for tenant context
CREATE SCHEMA IF NOT EXISTS app;

-- Step 2: Create tenant context function
CREATE OR REPLACE FUNCTION app.current_tenant_id() RETURNS text AS $$
DECLARE
    tenant_id text;
BEGIN
    SELECT current_setting('app.tenant_id', true) INTO tenant_id;
    RETURN tenant_id;
EXCEPTION
    WHEN undefined_object THEN RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Step 3: Enable RLS on all tenant tables
DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name IN (
            'tenants', 'users', 'customer_vehicles', 'service_requests',
            'inventory', 'technician_logs', 'media', 'job_cards',
            'service_parts_usage', 'warehouse_operations',
            'parts_usage_confirmation', 'employee_evaluations',
            'whatsapp_config'
        )
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    END LOOP;
END $$;

-- Step 4: Create application roles
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'application_user') THEN
        CREATE ROLE application_user;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'system_admin') THEN
        CREATE ROLE system_admin;
    END IF;
    
    -- Grant privileges to roles
    GRANT USAGE ON SCHEMA public TO application_user;
    GRANT USAGE ON SCHEMA app TO application_user;  -- Add this line
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO application_user;
    
    -- Allow current user to impersonate these roles
    GRANT application_user TO current_user;
    GRANT system_admin TO current_user;
END $$;

-- Step 5: Create policies for each table
DO $$
DECLARE
    tbl text;
BEGIN
    FOR tbl IN
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name IN (
            'users', 'customer_vehicles', 'service_requests',
            'inventory', 'technician_logs', 'media', 'job_cards',
            'service_parts_usage', 'warehouse_operations',
            'parts_usage_confirmation', 'employee_evaluations',
            'whatsapp_config'
        )
    LOOP
        -- Drop existing policies if they exist
        EXECUTE format(
            'DROP POLICY IF EXISTS tenant_isolation_select_%I ON %I;',
            tbl, tbl
        );
        EXECUTE format(
            'DROP POLICY IF EXISTS tenant_isolation_modify_%I ON %I;',
            tbl, tbl
        );
        EXECUTE format(
            'DROP POLICY IF EXISTS system_admin_bypass_%I ON %I;',
            tbl, tbl
        );

        -- Policy for SELECT (restricted to application_user)
        EXECUTE format(
            'CREATE POLICY tenant_isolation_select_%I ON %I
            FOR SELECT TO application_user
            USING (tenant_id = app.current_tenant_id());',
            tbl, tbl
        );
        
        -- Policy for INSERT, UPDATE, DELETE (restricted to application_user)
        EXECUTE format(
            'CREATE POLICY tenant_isolation_modify_%I ON %I
            FOR ALL TO application_user
            USING (tenant_id = app.current_tenant_id());',
            tbl, tbl
        );
        
        -- Policy for system_admin (bypass RLS)
        EXECUTE format(
            'CREATE POLICY system_admin_bypass_%I ON %I
            FOR ALL TO system_admin
            USING (true);',
            tbl, tbl
        );
    END LOOP;
    
    -- Drop existing policies for tenants table
    DROP POLICY IF EXISTS tenant_isolation_select_tenants ON tenants;
    DROP POLICY IF EXISTS tenant_isolation_modify_tenants ON tenants;

    -- Create new policies for tenants table
    CREATE POLICY tenant_isolation_select_tenants ON tenants
    FOR SELECT TO application_user
    USING (true);
    
    CREATE POLICY tenant_isolation_modify_tenants ON tenants
    FOR ALL TO system_admin USING (true);
END $$;