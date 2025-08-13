-- Update all customers to use the correct local tenant ID
UPDATE customers 
SET tenant_id = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c';

-- Update all vehicles to use the correct local tenant ID  
UPDATE vehicles 
SET tenant_id = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c';

-- Update any service requests to use the correct local tenant ID
UPDATE service_requests 
SET tenant_id = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c';

-- Verify the changes
SELECT 'Customers updated:' as table_name, count(*) as records FROM customers WHERE tenant_id = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c'
UNION ALL
SELECT 'Vehicles updated:', count(*) FROM vehicles WHERE tenant_id = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c'
UNION ALL  
SELECT 'Service requests updated:', count(*) FROM service_requests WHERE tenant_id = '7f90e3a2-c7b7-4113-9ac9-d3a4d4d49f5c';
