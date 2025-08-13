-- Remove legacy tables
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;

-- Remove legacy columns from service_requests
ALTER TABLE service_requests 
  DROP COLUMN IF EXISTS customer_id,
  DROP COLUMN IF EXISTS vehicle_id;

-- Update service_requests to use customer_vehicles
ALTER TABLE service_requests
  ALTER COLUMN customer_vehicle_id SET NOT NULL;