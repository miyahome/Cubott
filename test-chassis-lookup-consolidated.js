#!/usr/bin/env node

// Direct test of consolidated database chassis lookup
import { db } from './server/db.js';
import { customerVehicles, vehicles, customers, serviceRequests } from './shared/schema.js';
import { eq, and } from 'drizzle-orm';

async function testChassisLookup() {
  console.log('🔍 Testing Consolidated Chassis Number Lookup\n');
  
  const testChassis = 'WDH1234567890';
  console.log(`Testing chassis: ${testChassis}`);
  
  try {
    // Test 1: Check consolidated table
    console.log('\n1️⃣ Checking consolidated customer_vehicles table...');
    const consolidatedResult = await db
      .select()
      .from(customerVehicles)
      .where(eq(customerVehicles.chassisNumber, testChassis));
    
    console.log(`   Found ${consolidatedResult.length} records in consolidated table`);
    if (consolidatedResult.length > 0) {
      const record = consolidatedResult[0];
      console.log('   Customer:', record.name);
      console.log('   Phone:', record.phone);
      console.log('   Model:', record.model);
      console.log('   Chassis:', record.chassisNumber);
    }
    
    // Test 2: Check legacy tables
    console.log('\n2️⃣ Checking legacy vehicles table...');
    const legacyVehicle = await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.chassisNumber, testChassis));
    
    console.log(`   Found ${legacyVehicle.length} vehicles in legacy table`);
    
    // Test 3: Check service requests linking
    console.log('\n3️⃣ Checking service requests...');
    const serviceRequestsWithChassis = await db
      .select()
      .from(serviceRequests)
      .where(eq(serviceRequests.chassisNumber, testChassis));
    
    console.log(`   Found ${serviceRequestsWithChassis.length} service requests with this chassis`);
    
    // Test 4: Global lookup simulation (what our lookup function does)
    console.log('\n4️⃣ Testing global lookup logic...');
    
    // First try consolidated table
    let customerVehicle = consolidatedResult[0];
    
    if (!customerVehicle && legacyVehicle.length > 0) {
      // Fallback to legacy table
      const vehicle = legacyVehicle[0];
      if (vehicle.customerId) {
        const [customer] = await db
          .select()
          .from(customers)
          .where(eq(customers.id, vehicle.customerId));
        
        if (customer) {
          customerVehicle = {
            id: vehicle.id,
            tenantId: customer.tenantId,
            name: customer.name,
            phone: customer.phone,
            chassisNumber: vehicle.chassisNumber,
            model: vehicle.model,
            // ... other fields would be mapped here
          };
          console.log('   ✅ Successfully created consolidated format from legacy data');
        }
      }
    }
    
    if (customerVehicle) {
      console.log('\n✅ Final lookup result:');
      console.log('   Customer:', customerVehicle.name);
      console.log('   Phone:', customerVehicle.phone);
      console.log('   Chassis:', customerVehicle.chassisNumber);
      console.log('   Source:', consolidatedResult.length > 0 ? 'Consolidated Table' : 'Legacy Tables');
    } else {
      console.log('\n❌ No customer found for chassis number');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testChassisLookup()
  .then(() => {
    console.log('\n🎉 Chassis lookup test completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Test error:', error);
    process.exit(1);
  });