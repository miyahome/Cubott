import { db } from "./db";
import { users, employeeEvaluations } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcrypt";
import { nanoid } from "nanoid";

const technicianData = [
  {
    name: "Pushpa",
    dateOfJoining: "2022-08-08",
    totalExperience: "2Y - 7M - 5D",
    canLoadUnloadMachine: "expert" as const,
    canHarvestMachine: "expert" as const,
    skills: {
      cutterBarSection: "expert" as const,
      feederBarSection: "expert" as const,
      threshingSection: "expert" as const,
      sieveBoxAndAugers: "expert" as const,
      grainTankAndAugers: "expert" as const,
      chassisSection: "expert" as const,
      lubricantsOils: "expert" as const,
      engineSection: "expert" as const,
      others: "expert" as const,
    }
  },
  {
    name: "Mani",
    dateOfJoining: "2022-09-14",
    totalExperience: "2Y - 5M - 29D",
    canLoadUnloadMachine: "expert" as const,
    canHarvestMachine: "moderate" as const,
    skills: {
      cutterBarSection: "moderate" as const,
      feederBarSection: "expert" as const,
      threshingSection: "expert" as const,
      sieveBoxAndAugers: "expert" as const,
      grainTankAndAugers: "expert" as const,
      chassisSection: "expert" as const,
      lubricantsOils: "expert" as const,
      engineSection: "expert" as const,
      others: "expert" as const,
    }
  },
  {
    name: "Venky",
    dateOfJoining: "2024-01-24",
    totalExperience: "1Y - 1M - 17D",
    canLoadUnloadMachine: "expert" as const,
    canHarvestMachine: "training" as const,
    skills: {
      cutterBarSection: "training" as const,
      feederBarSection: "moderate" as const,
      threshingSection: "moderate" as const,
      sieveBoxAndAugers: "moderate" as const,
      grainTankAndAugers: "moderate" as const,
      chassisSection: "moderate" as const,
      lubricantsOils: "moderate" as const,
      engineSection: "cannot" as const,
      others: "training" as const,
    }
  },
  {
    name: "Mahesh",
    dateOfJoining: "2024-11-01",
    totalExperience: "4M - 12D",
    canLoadUnloadMachine: "moderate" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "moderate" as const,
      feederBarSection: "training" as const,
      threshingSection: "training" as const,
      sieveBoxAndAugers: "training" as const,
      grainTankAndAugers: "training" as const,
      chassisSection: "training" as const,
      lubricantsOils: "cannot" as const,
      engineSection: "training" as const,
      others: "training" as const,
    }
  },
  {
    name: "Santosh",
    dateOfJoining: "2024-11-06",
    totalExperience: "4M - 7D",
    canLoadUnloadMachine: "training" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "training" as const,
      feederBarSection: "training" as const,
      threshingSection: "training" as const,
      sieveBoxAndAugers: "training" as const,
      grainTankAndAugers: "training" as const,
      chassisSection: "training" as const,
      lubricantsOils: "cannot" as const,
      engineSection: "training" as const,
      others: "training" as const,
    }
  },
  {
    name: "Phani",
    dateOfJoining: "2024-09-19",
    totalExperience: "5M - 22D",
    canLoadUnloadMachine: "training" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "moderate" as const,
      feederBarSection: "moderate" as const,
      threshingSection: "moderate" as const,
      sieveBoxAndAugers: "moderate" as const,
      grainTankAndAugers: "moderate" as const,
      chassisSection: "moderate" as const,
      lubricantsOils: "cannot" as const,
      engineSection: "cannot" as const,
      others: "training" as const,
    }
  },
  {
    name: "Raju",
    dateOfJoining: "2024-11-06",
    totalExperience: "2M - 7D",
    canLoadUnloadMachine: "training" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "training" as const,
      feederBarSection: "training" as const,
      threshingSection: "training" as const,
      sieveBoxAndAugers: "training" as const,
      grainTankAndAugers: "training" as const,
      chassisSection: "training" as const,
      lubricantsOils: "training" as const,
      engineSection: "training" as const,
      others: "training" as const,
    }
  },
  {
    name: "Chitti Babu",
    dateOfJoining: "2024-09-02",
    totalExperience: "6M - 11D",
    canLoadUnloadMachine: "training" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "training" as const,
      feederBarSection: "training" as const,
      threshingSection: "training" as const,
      sieveBoxAndAugers: "training" as const,
      grainTankAndAugers: "training" as const,
      chassisSection: "training" as const,
      lubricantsOils: "training" as const,
      engineSection: "cannot" as const,
      others: "cannot" as const,
    }
  },
  {
    name: "Laxman Rao",
    dateOfJoining: "2022-11-09",
    totalExperience: "2Y - 4D",
    canLoadUnloadMachine: "cannot" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "training" as const,
      feederBarSection: "training" as const,
      threshingSection: "training" as const,
      sieveBoxAndAugers: "training" as const,
      grainTankAndAugers: "training" as const,
      chassisSection: "training" as const,
      lubricantsOils: "training" as const,
      engineSection: "cannot" as const,
      others: "cannot" as const,
    }
  },
  {
    name: "Mani (Welder)",
    dateOfJoining: "2024-07-01",
    totalExperience: "8M - 12D",
    canLoadUnloadMachine: "training" as const,
    canHarvestMachine: "cannot" as const,
    skills: {
      cutterBarSection: "training" as const,
      feederBarSection: "training" as const,
      threshingSection: "training" as const,
      sieveBoxAndAugers: "training" as const,
      grainTankAndAugers: "training" as const,
      chassisSection: "training" as const,
      lubricantsOils: "training" as const,
      engineSection: "cannot" as const,
      others: "training" as const,
    }
  }
];

async function seedTechniciansAndEvaluations() {
  console.log("Starting technician and evaluation seeding...");
  
  // First, get the tenant ID (assuming we're using the existing tenant)
  const tenantId = "005fa2e0-902e-4542-839f-04b73122e840"; // Using the existing tenant ID
  
  // Get admin user for evaluations
  const adminUsers = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
  if (adminUsers.length === 0) {
    throw new Error("No admin user found to create evaluations");
  }
  const adminUserId = adminUsers[0].id;

  for (const techData of technicianData) {
    try {
      // Check if technician already exists
      const existingTech = await db.select()
        .from(users)
        .where(and(
          eq(users.fullName, techData.name),
          eq(users.tenantId, tenantId)
        ))
        .limit(1);

      let technicianId: string;

      if (existingTech.length === 0) {
        // Create new technician user
        console.log(`Creating technician: ${techData.name}`);
        const hashedPassword = await bcrypt.hash("password123", 10);
        
        const [newTechnician] = await db.insert(users).values({
          id: nanoid(),
          tenantId: tenantId,
          username: `${techData.name.toLowerCase().replace(/\s+/g, '_')}_tech`,
          email: `${techData.name.toLowerCase().replace(/\s+/g, '.')}@company.com`,
          password: hashedPassword,
          fullName: techData.name,
          role: "technician" as const,
          phone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
          createdAt: new Date(),
          updatedAt: new Date()
        }).returning();
        
        technicianId = newTechnician.id;
        console.log(`✓ Created technician: ${techData.name}`);
      } else {
        technicianId = existingTech[0].id;
        console.log(`✓ Technician already exists: ${techData.name}`);
      }

      // Check if evaluation already exists
      const existingEvaluation = await db.select()
        .from(employeeEvaluations)
        .where(eq(employeeEvaluations.employeeId, technicianId))
        .limit(1);

      if (existingEvaluation.length === 0) {
        // Create evaluation
        console.log(`Creating evaluation for: ${techData.name}`);
        await db.insert(employeeEvaluations).values({
          id: nanoid(),
          tenantId: tenantId,
          employeeId: technicianId,
          evaluatedBy: adminUserId,
          evaluationDate: new Date("2025-03-13"),
          period: "quarterly" as const,
          dateOfJoining: new Date(techData.dateOfJoining),
          totalExperience: techData.totalExperience,
          canLoadUnloadMachine: techData.canLoadUnloadMachine,
          canHarvestMachine: techData.canHarvestMachine,
          cutterBarSection: techData.skills.cutterBarSection,
          feederBarSection: techData.skills.feederBarSection,
          threshingSection: techData.skills.threshingSection,
          sieveBoxAndAugers: techData.skills.sieveBoxAndAugers,
          grainTankAndAugers: techData.skills.grainTankAndAugers,
          chassisSection: techData.skills.chassisSection,
          lubricantsOils: techData.skills.lubricantsOils,
          engineSection: techData.skills.engineSection,
          others: techData.skills.others,
          overallRating: techData.canLoadUnloadMachine === "expert" && techData.canHarvestMachine === "expert" ? "excellent" as const :
                        techData.canLoadUnloadMachine === "expert" || techData.canHarvestMachine === "expert" ? "good" as const :
                        techData.canLoadUnloadMachine === "moderate" || techData.canHarvestMachine === "moderate" ? "satisfactory" as const :
                        "needs_improvement" as const,
          comments: `Initial evaluation based on skill assessment. Employee joined ${techData.dateOfJoining} with ${techData.totalExperience} experience.`,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✓ Created evaluation for: ${techData.name}`);
      } else {
        console.log(`✓ Evaluation already exists for: ${techData.name}`);
      }

    } catch (error) {
      console.error(`Error processing ${techData.name}:`, error);
    }
  }

  console.log("✅ Technician and evaluation seeding completed!");
}

// Run the seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedTechniciansAndEvaluations()
    .then(() => {
      console.log("Seeding completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seeding failed:", error);
      process.exit(1);
    });
}

export { seedTechniciansAndEvaluations };