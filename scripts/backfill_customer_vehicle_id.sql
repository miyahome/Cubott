-- Step 1: Create missing customer_vehicles from service_requests
INSERT INTO customer_vehicles (tenant_id, name, phone, chassis_number)
SELECT DISTINCT ON (sr.chassis_number)
  sr.tenant_id,
  sr.customer_name AS name,
  sr.customer_phone AS phone,
  sr.chassis_number
FROM service_requests sr
LEFT JOIN customer_vehicles cv ON sr.chassis_number = cv.chassis_number
WHERE cv.id IS NULL
AND sr.customer_vehicle_id IS NULL;

-- Step 2: Update service_requests with customer_vehicle_id
UPDATE service_requests sr
SET customer_vehicle_id = cv.id
FROM customer_vehicles cv
WHERE sr.chassis_number = cv.chassis_number
AND sr.customer_vehicle_id IS NULL;

-- Step 3: Set customer_vehicle_id as NOT NULL
ALTER TABLE service_requests
  ALTER COLUMN customer_vehicle_id SET NOT NULL;