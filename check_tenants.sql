-- Check what tenants exist
SELECT id, name FROM tenants;

-- Check what tenant your application should be using based on existing data
SELECT 
    'Option 1: Use existing tenant' as solution,
    t.id as tenant_id, 
    t.name as tenant_name,
    COUNT(c.id) as customer_count
FROM tenants t
LEFT JOIN customers c ON t.id = c.tenant_id
GROUP BY t.id, t.name
ORDER BY customer_count DESC;
