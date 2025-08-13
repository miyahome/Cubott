#!/usr/bin/env tsx

import { db } from "../server/db";
import { servicePartsUsage, serviceRequests, customers, vehicles, users, tenants } from "../shared/schema";
import { eq, and } from "drizzle-orm";

async function seedPartsData() {
  console.log("🌱 Seeding parts usage data for testing individual approval system...");

  try {
    // First, get a test tenant and manufacturer user
    const testTenants = await db.select().from(tenants).limit(1);
    if (testTenants.length === 0) {
      console.log("❌ No tenants found. Please create a tenant first.");
      return;
    }
    const tenant = testTenants[0];

    // Get a manufacturer user
    const manufacturerUsers = await db.select().from(users)
      .where(and(eq(users.tenantId, tenant.id), eq(users.role, 'manufacturer')))
      .limit(1);
    
    if (manufacturerUsers.length === 0) {
      console.log("❌ No manufacturer users found. Please create a manufacturer user first.");
      return;
    }
    const manufacturer = manufacturerUsers[0];

    // Get a technician user  
    const technicianUsers = await db.select().from(users)
      .where(and(eq(users.tenantId, tenant.id), eq(users.role, 'technician')))
      .limit(1);
    
    if (technicianUsers.length === 0) {
      console.log("❌ No technician users found. Please create a technician user first.");
      return;
    }
    const technician = technicianUsers[0];

    // Get a pending service request
    const pendingRequests = await db.select().from(serviceRequests)
      .where(and(
        eq(serviceRequests.tenantId, tenant.id), 
        eq(serviceRequests.status, 'pending_manufacturer_approval')
      ))
      .limit(1);

    if (pendingRequests.length === 0) {
      console.log("❌ No pending approval requests found. Please create a service request with pending approval status first.");
      return;
    }
    const serviceRequest = pendingRequests[0];

    console.log(`📝 Found service request: ${serviceRequest.ticketNumber}`);

    // Create some test parts usage data
    const testParts = [
      {
        tenantId: tenant.id,
        serviceRequestId: serviceRequest.id,
        partNumber: "AF-001-2024",
        partName: "Air Filter - Primary",
        quantity: 1,
        status: 'used_during_service' as const,
        usedBy: technician.id,
        notes: "Replaced during routine maintenance"
      },
      {
        tenantId: tenant.id,
        serviceRequestId: serviceRequest.id,
        partNumber: "HF-205-2024",
        partName: "Hydraulic Filter",
        quantity: 2,
        status: 'used_during_service' as const,
        usedBy: technician.id,
        notes: "Both filters were clogged and required replacement"
      },
      {
        tenantId: tenant.id,
        serviceRequestId: serviceRequest.id,
        partNumber: "CB-112-2024",
        partName: "Cutter Bar Blade Set",
        quantity: 1,
        status: 'used_during_service' as const,
        usedBy: technician.id,
        notes: "Blade set was damaged and needed replacement"
      },
      {
        tenantId: tenant.id,
        serviceRequestId: serviceRequest.id,
        partNumber: "EO-550-2024", 
        partName: "Engine Oil 15W-40",
        quantity: 5,
        status: 'used_during_service' as const,
        usedBy: technician.id,
        notes: "Full engine oil change during service"
      }
    ];

    // Insert parts usage data
    const insertedParts = await db.insert(servicePartsUsage)
      .values(testParts)
      .returning();

    console.log(`✅ Successfully created ${insertedParts.length} parts usage records:`);
    insertedParts.forEach(part => {
      console.log(`   - ${part.partName} (${part.partNumber}) - Qty: ${part.quantity}`);
    });

    console.log(`\n🎯 Test data ready! You can now test individual part approval at:`);
    console.log(`   Service Request: ${serviceRequest.ticketNumber}`);
    console.log(`   Tenant: ${tenant.name}`);
    console.log(`   Parts to approve: ${insertedParts.length}`);

  } catch (error) {
    console.error("❌ Error seeding parts data:", error);
    process.exit(1);
  }
}

// Run the seeding function
seedPartsData().then(() => {
  console.log("🏁 Parts seeding completed!");
  process.exit(0);
}).catch((error) => {
  console.error("❌ Fatal error:", error);
  process.exit(1);
});