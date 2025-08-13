import { db } from "./db";
import { tenants, users } from "@shared/schema";
import bcrypt from "bcrypt";

async function createPrakashDealer() {
  console.log("🏢 Creating Prakash Chelluri dealer...");

  try {
    // Create Prakash Chelluri tenant
    const [tenant] = await db.insert(tenants).values({
      name: "Prakash Chelluri Dealer",
      domain: "prakashchelluri.com",
      contactEmail: "prakash@prakashchelluri.com",
      contactPhone: "+91 98765 43220",
      address: "Prakash Chelluri Agricultural Services, Agricultural District, India"
    }).returning();

    console.log(`✅ Created tenant: ${tenant.name}`);

    // Create Prakash admin user
    const hashedPassword = await bcrypt.hash("password", 10);
    
    const [adminUser] = await db.insert(users).values({
      tenantId: tenant.id,
      username: "prakash",
      email: "prakash@prakashchelluri.com",
      password: hashedPassword,
      role: "admin" as const,
      fullName: "Prakash Chelluri",
      phone: "+91 98765 43220"
    }).returning();

    console.log(`✅ Created admin user: ${adminUser.fullName}`);

    console.log("\n🎉 Prakash Chelluri dealer created successfully!");
    console.log("\n📋 Login credentials:");
    console.log("Tenant: Prakash Chelluri Dealer");
    console.log("Admin - Username: prakash, Password: password");

  } catch (error) {
    console.error("❌ Error creating Prakash dealer:", error);
    throw error;
  }
}

// Run if called directly
createPrakashDealer()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

export { createPrakashDealer };