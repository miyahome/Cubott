import { storage } from "./storage";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

async function createDealerAdmin() {
  const dealerDomain = process.argv[2];
  const adminUsername = process.argv[3] || "admin";
  const adminPassword = process.argv[4] || "password123";

  if (!dealerDomain) {
    console.error("Usage: tsx server/create-dealer-admin.ts <dealer-domain> [username] [password]");
    console.error("Example: tsx server/create-dealer-admin.ts example.com admin mypassword");
    process.exit(1);
  }

  try {
    // Find the tenant by domain
    const tenants = await storage.getAllTenants();
    const tenant = tenants.find(t => t.domain === dealerDomain);
    
    if (!tenant) {
      console.error(`Dealer with domain '${dealerDomain}' not found.`);
      console.log("Available dealers:");
      tenants.forEach(t => console.log(`  - ${t.name} (${t.domain})`));
      process.exit(1);
    }

    // Check if admin user already exists
    const existingUser = await storage.getUserByUsername(adminUsername, tenant.id);
    if (existingUser) {
      console.log(`Admin user '${adminUsername}' already exists for ${tenant.name}.`);
      console.log(`Credentials: ${adminUsername} / ${adminPassword}`);
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create the admin user
    const adminUser = {
      id: nanoid(),
      tenantId: tenant.id,
      username: adminUsername,
      email: `${adminUsername}@${tenant.domain}`,
      password: hashedPassword,
      fullName: "Administrator",
      role: "admin" as const,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await storage.createUser(adminUser);

    console.log(`✅ Successfully created admin user for ${tenant.name}`);
    console.log(`📧 Domain: ${tenant.domain}`);
    console.log(`👤 Username: ${adminUsername}`);
    console.log(`🔑 Password: ${adminPassword}`);
    console.log(`🏢 Dealer: ${tenant.name}`);
    console.log("");
    console.log("The admin can now log in at the main login page by:");
    console.log("1. Selecting the dealer from the dropdown");
    console.log("2. Using the credentials above");

  } catch (error) {
    console.error("Error creating dealer admin:", error);
    process.exit(1);
  }
}

createDealerAdmin();