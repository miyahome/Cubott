#!/usr/bin/env tsx

import { storage } from "../server/storage";

async function checkTenants() {
  try {
    console.log("🔍 Checking tenants in database...");
    
    const tenants = await storage.getAllTenants();
    
    console.log(`📊 Found ${tenants.length} tenant(s):`);
    
    if (tenants.length === 0) {
      console.log("❌ No tenants found in database!");
      console.log("💡 You may need to run the seed script or create tenants manually.");
    } else {
      tenants.forEach((tenant, index) => {
        console.log(`\n${index + 1}. Tenant Details:`);
        console.log(`   ID: ${tenant.id}`);
        console.log(`   Name: ${tenant.name}`);
        console.log(`   Domain: ${tenant.domain || 'Not set'}`);
        console.log(`   Active: ${tenant.isActive ? '✅' : '❌'}`);
        console.log(`   Contact: ${tenant.contactPerson || 'Not set'}`);
        console.log(`   Phone: ${tenant.contactPhone || 'Not set'}`);
        console.log(`   Email: ${tenant.contactEmail || 'Not set'}`);
      });
    }
    
    // Check for Adwitha tenant specifically
    const adwithaTenant = tenants.find(t => 
      t.name.toLowerCase().includes('adwitha') || 
      t.name.toLowerCase().includes('adwita')
    );
    
    if (adwithaTenant) {
      console.log(`\n✅ Found Adwitha Agros tenant: ${adwithaTenant.name} (ID: ${adwithaTenant.id})`);
    } else {
      console.log(`\n❌ No Adwitha Agros tenant found!`);
      console.log(`💡 Create one with: npm run create-tenant`);
    }
    
  } catch (error) {
    console.error("❌ Error checking tenants:", error);
    process.exit(1);
  }
}

checkTenants()
  .then(() => {
    console.log("\n✅ Tenant check completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Failed to check tenants:", error);
    process.exit(1);
  });