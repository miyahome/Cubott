import { db } from "./db-local";
import { tenants, users, customers, vehicles, serviceRequests, inventory } from "@shared/schema";
import bcrypt from "bcrypt";

async function seedDatabase() {
  console.log("🌱 Seeding database...");

  try {
    // Create sample tenant
    const [tenant] = await db.insert(tenants).values({
      name: "Adwita Agros",
      domain: "adwita-agros.com",
      contactEmail: "info@adwita-agros.com",
      contactPhone: "+91 98765 43210",
      address: "123 Agricultural District, Maharashtra, India"
    }).returning();

    console.log(`✅ Created tenant: ${tenant.name}`);

    // Create sample users for the tenant
    const hashedPassword = await bcrypt.hash("admin123", 10);
    
    const sampleUsers = [
      {
        tenantId: tenant.id,
        username: "admin",
        email: "admin@adwita-agros.com",
        password: hashedPassword,
        role: "admin" as const,
        fullName: "System Administrator",
        phone: "+91 98765 43210"
      },
      {
        tenantId: tenant.id,
        username: "operator1",
        email: "operator@adwita-agros.com", 
        password: hashedPassword,
        role: "operator" as const,
        fullName: "Service Operator",
        phone: "+91 98765 43211"
      },
      {
        tenantId: tenant.id,
        username: "tech1",
        email: "technician@adwita-agros.com",
        password: hashedPassword,
        role: "technician" as const,
        fullName: "Field Technician",
        phone: "+91 98765 43212"
      },
      {
        tenantId: tenant.id,
        username: "manufacturer1",
        email: "manufacturer@adwita-agros.com",
        password: hashedPassword,
        role: "manufacturer" as const,
        fullName: "Manufacturer Representative",
        phone: "+91 98765 43213"
      },
      {
        tenantId: tenant.id,
        username: "warehouse1",
        email: "warehouse@adwita-agros.com",
        password: hashedPassword,
        role: "manufacturer_warehouse" as const,
        fullName: "Warehouse Manager",
        phone: "+91 98765 43214"
      },
      {
        tenantId: tenant.id,
        username: "supervisor1",
        email: "supervisor@adwita-agros.com",
        password: hashedPassword,
        role: "supervisor" as const,
        fullName: "Field Supervisor",
        phone: "+91 98765 43215"
      }
    ];

    const createdUsers = await db.insert(users).values(sampleUsers).returning();
    console.log(`✅ Created ${createdUsers.length} users`);

    // Create sample customers
    const sampleCustomers = [
      {
        tenantId: tenant.id,
        name: "Ramesh Patil",
        phone: "+91 99887 76543",
        alternatePhone: "+91 99887 76544",
        email: "ramesh@example.com",
        address: "Village Shirdi, Ahmednagar, Maharashtra"
      },
      {
        tenantId: tenant.id,
        name: "Suresh Kumar",
        phone: "+91 99887 76545",
        email: "suresh@example.com",
        address: "Village Pandharpur, Solapur, Maharashtra"
      }
    ];

    const createdCustomers = await db.insert(customers).values(sampleCustomers).returning();
    console.log(`✅ Created ${createdCustomers.length} customers`);

    // Create sample vehicles
    const sampleVehicles = [
      {
        tenantId: tenant.id,
        customerId: createdCustomers[0].id,
        chassisNumber: "MH575DI2023001",
        model: "mahindra-575",
        yearOfPurchase: 2023,
        warrantyEndDate: new Date(2026, 11, 31) // 3 years warranty - still active
      },
      {
        tenantId: tenant.id,
        customerId: createdCustomers[1].id,
        chassisNumber: "JD5405MH2022001",
        model: "john-deere-5405",
        yearOfPurchase: 2022,
        warrantyEndDate: new Date(2024, 11, 31) // 2 years warranty - expired
      }
    ];

    const createdVehicles = await db.insert(vehicles).values(sampleVehicles).returning();
    console.log(`✅ Created ${createdVehicles.length} vehicles`);

    // Create sample inventory
    const sampleInventory = [
      {
        tenantId: tenant.id,
        partNumber: "ENG-OIL-15W40",
        partName: "Engine Oil 15W-40",
        category: "Filters & Oils",
        currentStock: 50,
        minStock: 10,
        supplier: "Mahindra OEM"
      },
      {
        tenantId: tenant.id,
        partNumber: "HYD-PUMP-575",
        partName: "Hydraulic Pump Assembly",
        category: "Hydraulic Parts",
        currentStock: 5,
        minStock: 2,
        supplier: "Mahindra OEM"
      },
      {
        tenantId: tenant.id,
        partNumber: "AIR-FILTER-JD5405",
        partName: "Air Filter for John Deere 5405",
        category: "Filters & Oils",
        currentStock: 1,
        minStock: 5,
        supplier: "Universal Parts Co."
      },
      {
        tenantId: tenant.id,
        partNumber: "BELT-ALT-M575",
        partName: "Alternator Belt for Mahindra 575",
        category: "Belts & Chains",
        currentStock: 8,
        minStock: 3,
        supplier: "Mahindra OEM"
      },
      {
        tenantId: tenant.id,
        partNumber: "SPARK-PLUG-JD",
        partName: "Spark Plug Set",
        category: "Engine Parts",
        currentStock: 20,
        minStock: 8,
        supplier: "Universal Parts Co."
      }
    ];

    const createdInventory = await db.insert(inventory).values(sampleInventory).returning();
    console.log(`✅ Created ${createdInventory.length} inventory items`);

    // Create sample service requests
    const sampleRequests = [
      {
        tenantId: tenant.id,
        ticketNumber: "SR-2024001",
        customerName: createdCustomers[0].name,
        chassisNumber: createdVehicles[0].chassisNumber,
        customerId: createdCustomers[0].id,
        vehicleId: createdVehicles[0].id,
        type: "oil_change" as const,
        status: "pending" as const,
        priority: "normal" as const,
        description: "Regular oil change and maintenance check required",
        currentLocation: "Village Shirdi, near main temple",
        alternatePhone: "+91 99887 76544",
        warrantyStatus: "active"
      },
      {
        tenantId: tenant.id,
        ticketNumber: "SR-2024002", 
        customerName: createdCustomers[1].name,
        chassisNumber: createdVehicles[1].chassisNumber,
        customerId: createdCustomers[1].id,
        vehicleId: createdVehicles[1].id,
        type: "breakdown" as const,
        status: "in_progress" as const,
        priority: "high" as const,
        description: "Hydraulic system not working, unable to lift implements",
        currentLocation: "Village Pandharpur, Farmer's field",
        alternatePhone: "+91 99887 76546",
        warrantyStatus: "expired",
        assignedTechnicianId: createdUsers[2].id
      }
    ];

    const createdRequests = await db.insert(serviceRequests).values(sampleRequests).returning();
    console.log(`✅ Created ${createdRequests.length} service requests`);

    console.log("\n🎉 Database seeded successfully!");
    console.log("\n📋 Login credentials:");
    console.log("Tenant: Adwita Agros");
    console.log("Admin - Username: admin, Password: admin123");
    console.log("Operator - Username: operator1, Password: admin123");  
    console.log("Technician - Username: tech1, Password: admin123");
    console.log("Manufacturer - Username: manufacturer1, Password: admin123");
    console.log("Warehouse - Username: warehouse1, Password: admin123");
    console.log("Supervisor - Username: supervisor1, Password: admin123");

  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

// Run if called directly
seedDatabase()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));

export { seedDatabase };