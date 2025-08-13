import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, decimal, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Tenant context interface
export interface TenantContext {
  tenantId: string | null;
}

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "system_admin",  // Can manage all tenants across the platform
  "admin",         // Can manage within their dealer/tenant
  "operator", 
  "technician",
  "manufacturer",
  "manufacturer_warehouse",
  "supervisor"
]);

export const requestTypeEnum = pgEnum("request_type", [
  "oil_change",
  "breakdown", 
  "warranty_claim",
  "service",
  "other"
]);

export const requestStatusEnum = pgEnum("request_status", [
  "pending",
  "approved", 
  "assigned",
  "in_progress",
  "awaiting_parts",
  "pending_manufacturer_approval",
  "completed",
  "cancelled"
]);

export const priorityEnum = pgEnum("priority", [
  "normal",
  "high", 
  "urgent"
]);

export const partUsageStatusEnum = pgEnum("part_usage_status", [
  "used_during_service",
  "awaiting_manufacturer_approval",
  "approved_by_manufacturer", 
  "rejected_by_manufacturer",
  "issued_from_warehouse",
  "collected_by_customer",
  "collected_by_adwita"
]);

export const jobCardStatusEnum = pgEnum("job_card_status", [
  "created",
  "in_progress", 
  "parts_requested",
  "awaiting_approval",
  "completed"
]);

export const evaluationPeriodEnum = pgEnum("evaluation_period", [
  "monthly",
  "quarterly",
  "annual"
]);

export const performanceRatingEnum = pgEnum("performance_rating", [
  "excellent",
  "good", 
  "satisfactory",
  "needs_improvement",
  "unsatisfactory"
]);

export const skillLevelEnum = pgEnum("skill_level", [
  "expert",
  "moderate", 
  "training",
  "cannot"
]);

// Tenants table
export const tenants = pgTable("tenants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  domain: text("domain").unique(),
  logo: text("logo"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: text("address"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id), // nullable for system admins
  username: text("username").notNull(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Consolidated Customer-Vehicle table
export const customerVehicles = pgTable("customer_vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  // Customer information
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  alternatePhone: text("alternate_phone"),
  email: text("email"),
  address: text("address"),
  village: text("village"),
  // Vehicle information
  chassisNumber: text("chassis_number").notNull().unique(),
  engineNumber: text("engine_number"),
  model: text("model"),
  hp: text("hp"), // Horse power
  batteryNumber: text("battery_number"),
  yearOfPurchase: integer("year_of_purchase"),
  purchaseDate: date("purchase_date"),
  warrantyMonths: integer("warranty_months").default(12),
  warrantyEndDate: timestamp("warranty_end_date"),
  lastServiceDate: timestamp("last_service_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});


// Service Requests table
export const serviceRequests = pgTable("service_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  ticketNumber: text("ticket_number").notNull(),
  customerName: text("customer_name").notNull(),
  chassisNumber: text("chassis_number").notNull(),
  customerVehicleId: varchar("customer_vehicle_id").references(() => customerVehicles.id).notNull(),
  type: requestTypeEnum("type").notNull(),
  status: requestStatusEnum("status").default("pending"),
  priority: priorityEnum("priority").default("normal"),
  description: text("description").notNull(),
  currentLocation: text("current_location").notNull(),
  customerPhone: text("customer_phone"), // Primary phone number from customer database
  alternatePhone: text("alternate_phone"), // Customer-provided alternate number
  kmsDriven: integer("kms_driven"), // Legacy field, now using meterReading
  meterReading: integer("meter_reading"), // Primary meter reading field
  warrantyStatus: text("warranty_status"), // "active", "expired", "unknown"
  serviceType: text("service_type"), // "warranty", "paid", etc.
  maintenanceType: text("maintenance_type"), // "preventive", "corrective", etc.
  assignedTechnicianId: varchar("assigned_technician_id").references(() => users.id),
  assignedTechnicians: text("assigned_technicians").default("[]"), // JSON array of technician IDs for multi-technician support
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Inventory table
export const inventory = pgTable("inventory", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  partNumber: text("part_number").notNull().unique(),
  partName: text("part_name").notNull(),
  category: text("category").notNull(),
  currentStock: integer("current_stock").default(0),
  minStock: integer("min_stock").default(0),
  supplier: text("supplier"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Technician Logs table
export const technicianLogs = pgTable("technician_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  serviceRequestId: varchar("service_request_id").references(() => serviceRequests.id).notNull(),
  technicianId: varchar("technician_id").references(() => users.id).notNull(),
  timeSpent: integer("time_spent"), // in minutes
  workDescription: text("work_description"),
  partsUsed: text("parts_used"), // JSON array of part IDs
  createdAt: timestamp("created_at").defaultNow()
});

// Media table for photos/videos
export const media = pgTable("media", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  serviceRequestId: varchar("service_request_id").references(() => serviceRequests.id),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size"),
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
});

// Job Cards table - Created by supervisor when vehicle arrives
export const jobCards = pgTable("job_cards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  serviceRequestId: varchar("service_request_id").references(() => serviceRequests.id).notNull().unique(), // Use as primary identifier
  jobCardNumber: text("job_card_number").notNull().unique(), // Unique job card number
  issuesReported: text("issues_reported").notNull(), // JSON array of issues
  estimatedHours: integer("estimated_hours"),
  status: jobCardStatusEnum("status").default("created"),
  createdBy: varchar("created_by").references(() => users.id).notNull(), // Supervisor
  assignedTechnicianId: varchar("assigned_technician_id").references(() => users.id),
  workInstructions: text("work_instructions"), // Work instructions for technician
  
  // Additional job sheet fields to be filled
  meterReading: integer("meter_reading"), // Auto-filled from service request meter reading
  serviceType: text("service_type"), // Auto-filled from service request
  trackNumber: text("track_number"),
  meterSealAvailable: boolean("meter_seal_available"),
  fuelTankLevel: text("fuel_tank_level"), // "X/10" format
  sideDoorsHandOver: boolean("side_doors_hand_over"),
  toolBoxHandOver: boolean("tool_box_hand_over"),
  videoTaken: boolean("video_taken"),
  
  // Complaint sections - all text fields for manual entry
  cutterBarSection: text("cutter_bar_section"),
  feederBoxSection: text("feeder_box_section"),
  threshingSection: text("threshing_section"),
  sieveBoxAndAugers: text("sieve_box_and_augers"),
  grainTankAndAugers: text("grain_tank_and_augers"),
  chassisSection: text("chassis_section"),
  engineSection: text("engine_section"),
  bodyParts: text("body_parts"),
  otherComplaints: text("other_complaints"),
  
  // Parts usage integrated into job card
  partsUsage: text("parts_usage").default("[]"), // JSON array of parts used
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Service Parts Usage table - Track parts used during service
export const servicePartsUsage = pgTable("service_parts_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  serviceRequestId: varchar("service_request_id").references(() => serviceRequests.id).notNull(),
  jobCardId: varchar("job_card_id").references(() => jobCards.id),
  partNumber: text("part_number").notNull(),
  partName: text("part_name").notNull(),
  quantity: integer("quantity").notNull(),
  status: partUsageStatusEnum("status").default("used_during_service"),
  usedBy: varchar("used_by").references(() => users.id).notNull(), // Technician
  manufacturerApprovedAt: timestamp("manufacturer_approved_at"),
  manufacturerApprovedBy: varchar("manufacturer_approved_by").references(() => users.id), // Manufacturer user
  rejectionReason: text("rejection_reason"), // Reason for rejection if status is rejected
  warehouseIssuedAt: timestamp("warehouse_issued_at"),
  collectedAt: timestamp("collected_at"),
  collectedBy: text("collected_by"), // "customer" or "adwita"
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Warehouse Operations table - Track part distribution from warehouse
export const warehouseOperations = pgTable("warehouse_operations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  servicePartsUsageId: varchar("service_parts_usage_id").references(() => servicePartsUsage.id).notNull(),
  operationType: text("operation_type").notNull(), // "issue_to_customer", "issue_to_adwita"
  recipientName: text("recipient_name").notNull(),
  recipientPhone: text("recipient_phone"),
  photoPath: text("photo_path"), // Photo of parts being handed over
  verificationNotes: text("verification_notes"),
  issuedBy: varchar("issued_by").references(() => users.id).notNull(), // Warehouse assistant
  createdAt: timestamp("created_at").defaultNow()
});

// Parts Usage Confirmation table - Track when dealers confirm parts were installed in machines
export const partsUsageConfirmation = pgTable("parts_usage_confirmation", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  servicePartsUsageId: varchar("service_parts_usage_id").references(() => servicePartsUsage.id).notNull(),
  warehouseOperationId: varchar("warehouse_operation_id").references(() => warehouseOperations.id),
  confirmedBy: varchar("confirmed_by").references(() => users.id).notNull(), // Dealer user who confirms
  installationPhotoPath: text("installation_photo_path").notNull(), // Photo showing part installed in machine
  chassisNumber: text("chassis_number").notNull(), // Machine where part was installed
  installationNotes: text("installation_notes"), // Optional notes about installation
  installationDate: timestamp("installation_date").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

// Employee Evaluations table - Track technician skill assessments
export const employeeEvaluations = pgTable("employee_evaluations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").references(() => tenants.id).notNull(),
  employeeId: varchar("employee_id").references(() => users.id).notNull(),
  evaluatedBy: varchar("evaluated_by").references(() => users.id).notNull(),
  evaluationDate: timestamp("evaluation_date").notNull(),
  period: evaluationPeriodEnum("period").notNull(),
  dateOfJoining: timestamp("date_of_joining"),
  totalExperience: text("total_experience"),
  canLoadUnloadMachine: skillLevelEnum("can_load_unload_machine"),
  canHarvestMachine: skillLevelEnum("can_harvest_machine"),
  cutterBarSection: skillLevelEnum("cutter_bar_section"),
  feederBarSection: skillLevelEnum("feeder_bar_section"),
  threshingSection: skillLevelEnum("threshing_section"),
  sieveBoxAndAugers: skillLevelEnum("sieve_box_and_augers"),
  grainTankAndAugers: skillLevelEnum("grain_tank_and_augers"),
  chassisSection: skillLevelEnum("chassis_section"),
  lubricantsOils: skillLevelEnum("lubricants_oils"),
  engineSection: skillLevelEnum("engine_section"),
  others: skillLevelEnum("others"),
  overallRating: performanceRatingEnum("overall_rating"),
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// WhatsApp Configuration table for dynamic tenant mapping
export const whatsappConfig = pgTable("whatsapp_config", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: text("tenant_id").notNull().references(() => tenants.id),
  businessAccountId: text("business_account_id").unique(),
  phoneNumberId: text("phone_number_id").unique(),
  webhookUrl: text("webhook_url"),
  isActive: boolean("is_active").default(true),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Relations
export const tenantsRelations = relations(tenants, ({ many }) => ({
  users: many(users),
  serviceRequests: many(serviceRequests),
  inventory: many(inventory),
  technicianLogs: many(technicianLogs),
  media: many(media),
  whatsappConfigs: many(whatsappConfig)
}));

export const whatsappConfigRelations = relations(whatsappConfig, ({ one }) => ({
  tenant: one(tenants, {
    fields: [whatsappConfig.tenantId],
    references: [tenants.id]
  })
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [users.tenantId],
    references: [tenants.id]
  }),
  assignedRequests: many(serviceRequests),
  technicianLogs: many(technicianLogs),
  uploadedMedia: many(media)
}));


export const serviceRequestsRelations = relations(serviceRequests, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [serviceRequests.tenantId],
    references: [tenants.id]
  }),
  assignedTechnician: one(users, {
    fields: [serviceRequests.assignedTechnicianId],
    references: [users.id]
  }),
  technicianLogs: many(technicianLogs),
  media: many(media)
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  tenant: one(tenants, {
    fields: [inventory.tenantId],
    references: [tenants.id]
  })
}));

export const technicianLogsRelations = relations(technicianLogs, ({ one }) => ({
  tenant: one(tenants, {
    fields: [technicianLogs.tenantId],
    references: [tenants.id]
  }),
  serviceRequest: one(serviceRequests, {
    fields: [technicianLogs.serviceRequestId],
    references: [serviceRequests.id]
  }),
  technician: one(users, {
    fields: [technicianLogs.technicianId],
    references: [users.id]
  })
}));

export const mediaRelations = relations(media, ({ one }) => ({
  tenant: one(tenants, {
    fields: [media.tenantId],
    references: [tenants.id]
  }),
  serviceRequest: one(serviceRequests, {
    fields: [media.serviceRequestId],
    references: [serviceRequests.id]
  }),
  uploadedBy: one(users, {
    fields: [media.uploadedBy],
    references: [users.id]
  })
}));

export const partsUsageConfirmationRelations = relations(partsUsageConfirmation, ({ one }) => ({
  tenant: one(tenants, {
    fields: [partsUsageConfirmation.tenantId],
    references: [tenants.id]
  }),
  servicePartsUsage: one(servicePartsUsage, {
    fields: [partsUsageConfirmation.servicePartsUsageId],
    references: [servicePartsUsage.id]
  }),
  warehouseOperation: one(warehouseOperations, {
    fields: [partsUsageConfirmation.warehouseOperationId],
    references: [warehouseOperations.id]
  }),
  confirmedBy: one(users, {
    fields: [partsUsageConfirmation.confirmedBy],
    references: [users.id]
  })
}));

export const jobCardsRelations = relations(jobCards, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [jobCards.tenantId],
    references: [tenants.id]
  }),
  serviceRequest: one(serviceRequests, {
    fields: [jobCards.serviceRequestId],
    references: [serviceRequests.id]
  }),
  createdBy: one(users, {
    fields: [jobCards.createdBy],
    references: [users.id]
  }),
  assignedTechnician: one(users, {
    fields: [jobCards.assignedTechnicianId],
    references: [users.id]
  }),
  partsUsage: many(servicePartsUsage)
}));

export const servicePartsUsageRelations = relations(servicePartsUsage, ({ one, many }) => ({
  tenant: one(tenants, {
    fields: [servicePartsUsage.tenantId],
    references: [tenants.id]
  }),
  serviceRequest: one(serviceRequests, {
    fields: [servicePartsUsage.serviceRequestId],
    references: [serviceRequests.id]
  }),
  jobCard: one(jobCards, {
    fields: [servicePartsUsage.jobCardId],
    references: [jobCards.id]
  }),
  usedBy: one(users, {
    fields: [servicePartsUsage.usedBy],
    references: [users.id]
  }),
  warehouseOperations: many(warehouseOperations)
}));

export const warehouseOperationsRelations = relations(warehouseOperations, ({ one }) => ({
  tenant: one(tenants, {
    fields: [warehouseOperations.tenantId],
    references: [tenants.id]
  }),
  servicePartsUsage: one(servicePartsUsage, {
    fields: [warehouseOperations.servicePartsUsageId],
    references: [servicePartsUsage.id]
  }),
  issuedBy: one(users, {
    fields: [warehouseOperations.issuedBy],
    references: [users.id]
  })
}));

export const employeeEvaluationsRelations = relations(employeeEvaluations, ({ one }) => ({
  tenant: one(tenants, {
    fields: [employeeEvaluations.tenantId],
    references: [tenants.id]
  }),
  employee: one(users, {
    fields: [employeeEvaluations.employeeId],
    references: [users.id]
  }),
  evaluator: one(users, {
    fields: [employeeEvaluations.evaluatedBy],
    references: [users.id]
  })
}));

// Insert schemas
export const insertTenantSchema = createInsertSchema(tenants).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});


export const insertCustomerVehicleSchema = createInsertSchema(customerVehicles).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertServiceRequestSchema = createInsertSchema(serviceRequests).omit({
  id: true,
  ticketNumber: true,
  createdAt: true,
  updatedAt: true
});

export const insertInventorySchema = createInsertSchema(inventory).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertTechnicianLogSchema = createInsertSchema(technicianLogs).omit({
  id: true,
  createdAt: true
});

export const insertMediaSchema = createInsertSchema(media).omit({
  id: true,
  createdAt: true
});

export const insertJobCardSchema = createInsertSchema(jobCards).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertServicePartsUsageSchema = createInsertSchema(servicePartsUsage).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertWarehouseOperationSchema = createInsertSchema(warehouseOperations).omit({
  id: true,
  createdAt: true
});

export const insertEmployeeEvaluationSchema = createInsertSchema(employeeEvaluations).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertPartsUsageConfirmationSchema = createInsertSchema(partsUsageConfirmation).omit({
  id: true,
  createdAt: true
});

export const insertWhatsappConfigSchema = createInsertSchema(whatsappConfig).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// Types
export type Tenant = typeof tenants.$inferSelect;
export type InsertTenant = z.infer<typeof insertTenantSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;


export type CustomerVehicle = typeof customerVehicles.$inferSelect;
export type InsertCustomerVehicle = z.infer<typeof insertCustomerVehicleSchema>;

export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;

export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = z.infer<typeof insertInventorySchema>;

export type TechnicianLog = typeof technicianLogs.$inferSelect;
export type InsertTechnicianLog = z.infer<typeof insertTechnicianLogSchema>;

export type Media = typeof media.$inferSelect;
export type InsertMedia = z.infer<typeof insertMediaSchema>;

export type JobCard = typeof jobCards.$inferSelect;
export type InsertJobCard = z.infer<typeof insertJobCardSchema>;

export type ServicePartsUsage = typeof servicePartsUsage.$inferSelect;
export type InsertServicePartsUsage = z.infer<typeof insertServicePartsUsageSchema>;

export type WarehouseOperation = typeof warehouseOperations.$inferSelect;
export type InsertWarehouseOperation = z.infer<typeof insertWarehouseOperationSchema>;

export type PartsUsageConfirmation = typeof partsUsageConfirmation.$inferSelect;
export type InsertPartsUsageConfirmation = z.infer<typeof insertPartsUsageConfirmationSchema>;

export type EmployeeEvaluation = typeof employeeEvaluations.$inferSelect;
export type InsertEmployeeEvaluation = z.infer<typeof insertEmployeeEvaluationSchema>;

export type WhatsappConfig = typeof whatsappConfig.$inferSelect;
export type InsertWhatsappConfig = z.infer<typeof insertWhatsappConfigSchema>;
