import { db } from "./db";
import { customers, vehicles, customerVehicles } from "@shared/schema";
import { eq } from "drizzle-orm";

/**
 * Migration script to populate consolidated customerVehicles table
 * from existing customers and vehicles tables.
 * 
 * This should be run once after the new table structure is deployed.
 */
async function migrateToConsolidatedTable() {
  console.log("Starting migration to consolidated customer_vehicles table...");
  
  try {
    // Get all vehicles that have a customer association
    const vehiclesWithCustomers = await db
      .select({
        vehicle: vehicles,
        customer: customers
      })
      .from(vehicles)
      .innerJoin(customers, eq(vehicles.customerId, customers.id));
    
    console.log(`Found ${vehiclesWithCustomers.length} vehicle-customer combinations to migrate`);
    
    let migratedCount = 0;
    
    for (const { vehicle, customer } of vehiclesWithCustomers) {
      // Check if this combination already exists in the consolidated table
      const existing = await db
        .select()
        .from(customerVehicles)
        .where(eq(customerVehicles.chassisNumber, vehicle.chassisNumber));
      
      if (existing.length === 0) {
        // Create consolidated record
        const consolidatedData = {
          tenantId: customer.tenantId,
          name: customer.name,
          phone: customer.phone,
          alternatePhone: customer.alternatePhone,
          email: customer.email,
          address: customer.address,
          village: customer.village,
          chassisNumber: vehicle.chassisNumber,
          engineNumber: vehicle.engineNumber,
          model: vehicle.model,
          hp: vehicle.hp,
          batteryNumber: vehicle.batteryNumber,
          yearOfPurchase: vehicle.yearOfPurchase,
          purchaseDate: vehicle.purchaseDate,
          warrantyMonths: vehicle.warrantyMonths,
          warrantyEndDate: vehicle.warrantyEndDate,
          lastServiceDate: vehicle.lastServiceDate
        };
        
        await db.insert(customerVehicles).values(consolidatedData);
        migratedCount++;
        
        console.log(`Migrated: ${customer.name} - ${vehicle.chassisNumber}`);
      } else {
        console.log(`Skipped (already exists): ${customer.name} - ${vehicle.chassisNumber}`);
      }
    }
    
    console.log(`Migration completed successfully! Migrated ${migratedCount} records.`);
    console.log("Note: Legacy tables (customers, vehicles) are preserved for backward compatibility.");
    
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

// Run migration if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  migrateToConsolidatedTable()
    .then(() => {
      console.log("Migration script completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Migration script failed:", error);
      process.exit(1);
    });
}

export { migrateToConsolidatedTable };