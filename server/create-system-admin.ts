import { db } from "./db-local";
import { users } from "../shared/schema";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

async function createSystemAdmin() {
  try {
    const hashedPassword = await bcrypt.hash("SystemAdmin2025!", 10);
    
    const systemAdmin = await db.insert(users).values({
      id: nanoid(),
      username: "systemadmin",
      email: "systemadmin@agriflow.com",
      password: hashedPassword,
      fullName: "System Administrator",
      role: "system_admin",
      tenantId: null, // System admin doesn't belong to any specific tenant
      isActive: true
    }).returning();

    console.log("System admin created successfully:", {
      id: systemAdmin[0].id,
      username: systemAdmin[0].username,
      role: systemAdmin[0].role
    });
    
    console.log("\nLogin credentials:");
    console.log("Username: systemadmin");
    console.log("Password: SystemAdmin2025!");
    console.log("Note: System admin can log in without selecting a tenant");
    
  } catch (error) {
    console.error("Error creating system admin:", error);
  }
}

createSystemAdmin();