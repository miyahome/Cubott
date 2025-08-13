# Row-Level Security (RLS) Implementation Guide

## Overview
This document describes the Row-Level Security (RLS) implementation for tenant isolation in our application. RLS policies ensure that users can only access data belonging to their own tenant.

## Tables with RLS Policies
The following tables have RLS policies enabled:
- tenants
- users
- customer_vehicles
- service_requests
- inventory
- technician_logs
- media
- job_cards
- service_parts_usage
- warehouse_operations
- parts_usage_confirmation
- employee_evaluations
- whatsapp_config

## Policy Details
All tables (except tenants) follow the same policy pattern:

### SELECT Policy
```sql
CREATE POLICY tenant_isolation_policy_select ON table_name
FOR SELECT TO application_user
USING (tenant_id = app.current_tenant_id());
```

### MODIFY Policy (INSERT, UPDATE, DELETE)
```sql
CREATE POLICY tenant_isolation_policy_modify ON table_name
FOR ALL TO application_user
USING (tenant_id = app.current_tenant_id());
```

### System Admin Bypass Policy
```sql
CREATE POLICY system_admin_bypass_table_name ON table_name
FOR ALL TO system_admin
USING (true);
```

### Special Case: Tenants Table
```sql
CREATE POLICY tenants_select_policy ON tenants
FOR SELECT TO application_user
USING (true);

CREATE POLICY tenants_modify_policy ON tenants
FOR ALL TO system_admin USING (true);
```

## Tenant Context Function
The `app.current_tenant_id()` function retrieves the current tenant ID from the session context:

```sql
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
```

## Testing RLS Policies
Tests are implemented in `scripts/test_rls_policies.js`. To run tests:
```bash
node scripts/test_rls_policies.js
```

Tests verify:
1. Tenant isolation (users only see their own data)
2. Cross-tenant access prevention
3. System admin bypass functionality
4. Proper functioning of current_tenant_id()

## Adding New Tables
When adding new tenant-scoped tables:
1. Add the table name to both RLS enablement blocks in `migrations/202508120521_rls_policies.sql`
2. Add test cases to `scripts/test_rls_policies.js`
3. Update this documentation