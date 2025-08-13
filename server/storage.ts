import { 
  users, type User, type InsertUser,
  tenants, type Tenant, type InsertTenant,
  customers, type Customer, type InsertCustomer, // Legacy
  vehicles, type Vehicle, type InsertVehicle, // Legacy
  customerVehicles, type CustomerVehicle, type InsertCustomerVehicle,
  serviceRequests, type ServiceRequest, type InsertServiceRequest,
  inventory, type Inventory, type InsertInventory,
  media, type Media, type InsertMedia,
  employeeEvaluations, type EmployeeEvaluation, type InsertEmployeeEvaluation,
  technicianLogs, type TechnicianLog, type InsertTechnicianLog,
  jobCards, type JobCard, type InsertJobCard,
  servicePartsUsage,
  warehouseOperations,
  partsUsageConfirmation,
  type PartsUsageConfirmation,
  type InsertPartsUsageConfirmation,
  whatsappConfig, type WhatsappConfig, type InsertWhatsappConfig
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, sql, desc, like, ilike, isNull, isNotNull, inArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import fs from "fs/promises";
import path from "path";
import ExcelJS from "exceljs";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string, tenantId?: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUser(id: string, updateData: Partial<InsertUser>, tenantId: string): Promise<User | undefined>;
  getUsersByTenant(tenantId: string): Promise<User[]>;
  deleteUser(id: string, tenantId: string): Promise<void>;

  // Tenants
  getAllTenants(): Promise<Tenant[]>;
  getAllTenantsWithUserCounts(): Promise<any[]>;
  getTenant(id: string): Promise<Tenant | undefined>;
  createTenant(insertTenant: InsertTenant): Promise<Tenant>;
  updateTenant(id: string, updateData: Partial<InsertTenant>): Promise<Tenant | undefined>;
  deleteTenant(id: string): Promise<boolean>;

  // Customer-Vehicles (Consolidated)
  getCustomerVehiclesByTenant(tenantId: string): Promise<CustomerVehicle[]>;
  createCustomerVehicle(insertCustomerVehicle: InsertCustomerVehicle): Promise<CustomerVehicle>;
  getCustomerVehicleByChassisNumber(chassisNumber: string, tenantId: string): Promise<CustomerVehicle | undefined>;

  // Legacy: Customers (for backward compatibility)
  getCustomersByTenant(tenantId: string): Promise<Customer[]>;
  createCustomer(insertCustomer: InsertCustomer): Promise<Customer>;

  // Legacy: Vehicles (for backward compatibility)  
  createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle>;

  // Service Requests
  getServiceRequestsByTenant(tenantId: string): Promise<ServiceRequest[]>;
  getServiceRequest(id: string, tenantId: string): Promise<ServiceRequest | undefined>;
  getServiceRequestsByTechnician(technicianId: string, tenantId: string): Promise<ServiceRequest[]>;
  createServiceRequest(insertServiceRequest: InsertServiceRequest): Promise<ServiceRequest>;
  updateServiceRequest(id: string, updateData: Partial<InsertServiceRequest>, tenantId: string): Promise<ServiceRequest | undefined>;
  createCustomerServiceRequest(data: any, tenantId: string): Promise<ServiceRequest>;
  lookupCustomerByChassisNumber(tenantId: string, chassisNumber: string): Promise<CustomerVehicle | undefined>;
  updateServiceRequestStatus(id: string, status: string, tenantId: string): Promise<ServiceRequest | undefined>;
  assignTechnician(requestId: string, technicianId: string, tenantId: string): Promise<ServiceRequest | undefined>;
  getVehicleByChassisNumber(chassisNumber: string, tenantId: string): Promise<Vehicle | undefined>;
  deleteServiceRequest(id: string, tenantId: string): Promise<boolean>;

  // Inventory
  getInventoryByTenant(tenantId: string): Promise<Inventory[]>;
  createInventoryItem(insertInventory: InsertInventory): Promise<Inventory>;

  // Media
  getMediaByServiceRequest(serviceRequestId: string, tenantId: string): Promise<Media[]>;
  createMediaForServiceRequest(insertMedia: InsertMedia): Promise<Media>;
  getMediaById(mediaId: string): Promise<Media | undefined>;

  // Employee Evaluations
  createEmployeeEvaluation(data: InsertEmployeeEvaluation): Promise<EmployeeEvaluation>;
  getEmployeeEvaluations(tenantId: string): Promise<EmployeeEvaluation[]>;
  getEmployeeEvaluationById(id: string, tenantId: string): Promise<EmployeeEvaluation | undefined>;
  updateEmployeeEvaluation(id: string, data: Partial<InsertEmployeeEvaluation>, tenantId: string): Promise<EmployeeEvaluation | undefined>;
  deleteEmployeeEvaluation(id: string, tenantId: string): Promise<void>;
  getEmployeeEvaluationsByEmployee(employeeId: string, tenantId: string): Promise<EmployeeEvaluation[]>;

  // Technician Logs
  createTechnicianLog(data: InsertTechnicianLog): Promise<TechnicianLog>;
  getTechnicianLogsByRequest(serviceRequestId: string, tenantId: string): Promise<TechnicianLog[]>;

  // Service Parts Usage - Individual Approval
  approveServicePart(partId: string, approvedBy: string, tenantId: string): Promise<any>;
  rejectServicePart(partId: string, rejectionReason: string, approvedBy: string, tenantId: string): Promise<any>;

  // Job Cards
  getJobCardsByTenant(tenantId: string): Promise<any[]>;
  createJobCard(insertJobCard: InsertJobCard, createdBy: string): Promise<JobCard>;
  closeJobCard(jobCardId: string, tenantId: string): Promise<JobCard>;

  // CSV Export/Import
  exportTableToCSV(tableName: string, tenantId?: string | null): Promise<string>;
  getCSVTemplate(tableName: string): Promise<string>;
  importCSVData(tableName: string, filePath: string, tenantId?: string | null): Promise<{ recordsImported: number; errors: string[] }>;

  // Customer-Vehicle Excel Import/Export
  exportCustomerVehiclesToExcel(tenantId?: string | null): Promise<Buffer>;
  getCustomerVehicleTemplate(): Promise<Buffer>;
  importCustomerVehicleData(fileBuffer: Buffer, tenantId: string): Promise<{ customersCreated: number, vehiclesCreated: number, errors: string[] }>;

  // WhatsApp Configuration - Dynamic Tenant Resolution
  getTenantByWhatsAppPhoneId(phoneNumberId: string): Promise<Tenant | undefined>;
  getTenantByWhatsAppBusinessId(businessAccountId: string): Promise<Tenant | undefined>;
  getTenantByDomain(domain: string): Promise<Tenant | undefined>;
  createWhatsappConfig(config: InsertWhatsappConfig): Promise<WhatsappConfig>;
  getWhatsappConfigsByTenant(tenantId: string): Promise<WhatsappConfig[]>;
  updateWhatsappConfig(id: string, config: Partial<InsertWhatsappConfig>): Promise<WhatsappConfig | undefined>;
  deleteWhatsappConfig(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string, tenantId?: string): Promise<User | undefined> {
    // Get all users for the tenant (or all users if no tenant specified)
    let allUsers: User[];
    if (tenantId) {
      allUsers = await db.select().from(users).where(eq(users.tenantId, tenantId));
    } else {
      allUsers = await db.select().from(users);
    }
    
    // Find user with case-insensitive username match
    const user = allUsers.find(u => u.username.toLowerCase() === username.toLowerCase());
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getUsersByTenant(tenantId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.tenantId, tenantId));
  }

  async getTechniciansForAssignment(tenantId: string, serviceType?: string): Promise<any[]> {
    // Get all technicians
    const technicianUsers = await db
      .select()
      .from(users)
      .where(and(eq(users.tenantId, tenantId), eq(users.role, 'technician')));

    // Get workload data (active assignments count) for each technician
    const techniciansWithWorkload = await Promise.all(
      technicianUsers.map(async (technician) => {
        // Count active service requests assigned to this technician
        const activeAssignmentsCount = await db
          .select({ count: sql<number>`COUNT(*)` })
          .from(serviceRequests)
          .where(
            and(
              eq(serviceRequests.tenantId, tenantId),
              or(
                eq(serviceRequests.assignedTechnicianId, technician.id),
                sql`${serviceRequests.assignedTechnicians}::text LIKE '%"${technician.id}"%'`
              ),
              inArray(serviceRequests.status, ['assigned', 'in_progress', 'pending_manufacturer_approval', 'awaiting_parts'])
            )
          );

        // Get employee evaluation for skills (if exists)
        const [evaluation] = await db
          .select()
          .from(employeeEvaluations)
          .where(eq(employeeEvaluations.employeeId, technician.id))
          .limit(1);

        // Determine skill relevance based on service type
        let relevantSkills: { skill: string; level: string; isRelevant: boolean }[] = [];
        
        if (evaluation) {
          const skillWeights = {
            'engine_repair': ['engineSection', 'lubricantsOils', 'chassisSection', 'canLoadUnloadMachine'],
            'harvesting_issue': ['canHarvestMachine', 'cutterBarSection', 'threshingSection'],
            'mechanical_repair': ['chassisSection', 'engineSection', 'lubricantsOils', 'sieveBoxAndAugers', 'grainTankAndAugers'],
            'oil_change': ['lubricantsOils', 'engineSection'],
            'breakdown': ['engineSection', 'chassisSection', 'lubricantsOils']
          };

          const relevantSkillNames = skillWeights[serviceType as keyof typeof skillWeights] || 
                                   skillWeights['mechanical_repair'];

          // Convert evaluation skills to display format
          const allSkills = [
            'engineSection', 'lubricantsOils', 'chassisSection', 'canLoadUnloadMachine',
            'canHarvestMachine', 'cutterBarSection', 'threshingSection', 'sieveBoxAndAugers',
            'grainTankAndAugers', 'fuelFillAndEngine', 'canOperateMachine'
          ];

          relevantSkills = allSkills
            .filter(skill => (evaluation as any)[skill])
            .map(skill => ({
              skill: skill.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
              level: (evaluation as any)[skill],
              isRelevant: relevantSkillNames.includes(skill)
            }))
            .filter(s => s.level !== 'cannot');
        }

        const assignmentCount = activeAssignmentsCount[0]?.count || 0;
        return {
          ...technician,
          activeAssignments: assignmentCount,
          isOverloaded: assignmentCount > 5, // Red warning for >5 assignments
          isHeavyLoad: assignmentCount >= 3 && assignmentCount <= 5, // Yellow warning for 3-5 assignments
          skills: relevantSkills,
          hasRelevantSkills: relevantSkills.some(s => s.isRelevant && ['expert', 'moderate'].includes(s.level))
        };
      })
    );

    // Sort by workload (least busy first) and relevant skills
    return techniciansWithWorkload.sort((a, b) => {
      // Prioritize technicians with relevant skills
      if (a.hasRelevantSkills && !b.hasRelevantSkills) return -1;
      if (!a.hasRelevantSkills && b.hasRelevantSkills) return 1;
      
      // Then sort by workload (least busy first)
      return a.activeAssignments - b.activeAssignments;
    });
  }

  async updateUser(id: string, updateData: Partial<InsertUser>, tenantId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(and(eq(users.id, id), eq(users.tenantId, tenantId)))
      .returning();
    return user || undefined;
  }

  // System admin specific methods (no tenant restriction)
  async updateUserAsAdmin(id: string, updateData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUserAsAdmin(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async deleteUser(id: string, tenantId: string): Promise<void> {
    await db.delete(users).where(and(eq(users.id, id), eq(users.tenantId, tenantId)));
  }

  // Tenants
  async getAllTenants(): Promise<Tenant[]> {
    return await db.select().from(tenants);
  }

  async getAllTenantsWithUserCounts(): Promise<any[]> {
    try {
      // Simplified approach: get tenants with user count as zero for now
      const allTenants = await db.select().from(tenants).orderBy(tenants.createdAt);
      
      return allTenants.map(tenant => ({
        ...tenant,
        userCount: 0 // Simplified for now - can be enhanced later
      }));
    } catch (error) {
      console.error('Error in getAllTenantsWithUserCounts:', error);
      throw error;
    }
  }

  async getTenant(id: string): Promise<Tenant | undefined> {
    const [tenant] = await db.select().from(tenants).where(eq(tenants.id, id));
    return tenant || undefined;
  }

  async createTenant(insertTenant: InsertTenant): Promise<Tenant> {
    const [tenant] = await db
      .insert(tenants)
      .values(insertTenant)
      .returning();
    return tenant;
  }

  async updateTenant(id: string, updateData: Partial<InsertTenant>): Promise<Tenant | undefined> {
    const [tenant] = await db
      .update(tenants)
      .set(updateData)
      .where(eq(tenants.id, id))
      .returning();
    return tenant || undefined;
  }

  async deleteTenant(id: string): Promise<boolean> {
    // First, delete all related data for this tenant (cascade delete)
    await db.delete(employeeEvaluations).where(eq(employeeEvaluations.tenantId, id));
    await db.delete(technicianLogs).where(eq(technicianLogs.tenantId, id));
    await db.delete(jobCards).where(eq(jobCards.tenantId, id));
    await db.delete(media).where(eq(media.tenantId, id));
    await db.delete(serviceRequests).where(eq(serviceRequests.tenantId, id));
    await db.delete(vehicles).where(eq(vehicles.tenantId, id));
    await db.delete(customers).where(eq(customers.tenantId, id));
    await db.delete(inventory).where(eq(inventory.tenantId, id));
    await db.delete(users).where(eq(users.tenantId, id));
    
    // Finally, delete the tenant itself
    const result = await db.delete(tenants).where(eq(tenants.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }



  // Vehicles
  async createVehicle(insertVehicle: InsertVehicle): Promise<Vehicle> {
    const [vehicle] = await db
      .insert(vehicles)
      .values(insertVehicle)
      .returning();
    return vehicle;
  }

  // Customer-Vehicles (Consolidated)
  async getCustomerVehiclesByTenant(tenantId: string): Promise<CustomerVehicle[]> {
    return await db.select().from(customerVehicles).where(eq(customerVehicles.tenantId, tenantId));
  }

  async createCustomerVehicle(insertCustomerVehicle: InsertCustomerVehicle): Promise<CustomerVehicle> {
    const [customerVehicle] = await db.insert(customerVehicles).values(insertCustomerVehicle).returning();
    return customerVehicle;
  }

  async getCustomerVehicleByChassisNumber(chassisNumber: string, tenantId: string): Promise<CustomerVehicle | undefined> {
    const normalizedChassisNumber = chassisNumber.toUpperCase().trim();
    const [customerVehicle] = await db
      .select()
      .from(customerVehicles)
      .where(and(
        eq(customerVehicles.tenantId, tenantId),
        eq(customerVehicles.chassisNumber, normalizedChassisNumber)
      ));
    return customerVehicle;
  }

  // Service Requests
  async getServiceRequestsByTenant(tenantId: string): Promise<ServiceRequest[]> {
    const results = await db
      .select({
        id: serviceRequests.id,
        tenantId: serviceRequests.tenantId,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: serviceRequests.customerName,
        chassisNumber: serviceRequests.chassisNumber,
        customerId: serviceRequests.customerId,
        vehicleId: serviceRequests.vehicleId,
        type: serviceRequests.type,
        description: serviceRequests.description,
        priority: serviceRequests.priority,
        status: serviceRequests.status,
        assignedTechnicianId: serviceRequests.assignedTechnicianId,
        assignedTechnicians: serviceRequests.assignedTechnicians,
        assignedTechnicianName: users.fullName,
        currentLocation: serviceRequests.currentLocation,
        alternatePhone: serviceRequests.alternatePhone,
        warrantyStatus: serviceRequests.warrantyStatus,
        createdAt: serviceRequests.createdAt,
        updatedAt: serviceRequests.updatedAt,
        completedAt: serviceRequests.completedAt,
        partsUsageCount: sql<number>`(
          SELECT COALESCE(COUNT(*), 0) 
          FROM service_parts_usage 
          WHERE service_request_id = ${serviceRequests.id}
        )`,
        hasProcessedParts: sql<boolean>`(
          SELECT COALESCE(COUNT(*), 0) > 0
          FROM service_parts_usage 
          WHERE service_request_id = ${serviceRequests.id}
          AND status IN ('issued_from_warehouse', 'collected_by_customer', 'collected_by_adwita')
        )`
      })
      .from(serviceRequests)
      .leftJoin(users, eq(serviceRequests.assignedTechnicianId, users.id))
      .where(eq(serviceRequests.tenantId, tenantId));
    
    return results as any;
  }

  async getServiceRequest(id: string, tenantId: string): Promise<ServiceRequest | undefined> {
    const [request] = await db
      .select({
        id: serviceRequests.id,
        tenantId: serviceRequests.tenantId,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: serviceRequests.customerName,
        customerPhone: serviceRequests.customerPhone,
        chassisNumber: serviceRequests.chassisNumber,
        customerId: serviceRequests.customerId,
        vehicleId: serviceRequests.vehicleId,
        type: serviceRequests.type,
        description: serviceRequests.description,
        priority: serviceRequests.priority,
        status: serviceRequests.status,
        assignedTechnicianId: serviceRequests.assignedTechnicianId,
        assignedTechnicians: serviceRequests.assignedTechnicians,
        currentLocation: serviceRequests.currentLocation,
        alternatePhone: serviceRequests.alternatePhone,
        warrantyStatus: serviceRequests.warrantyStatus,
        serviceType: serviceRequests.serviceType,
        maintenanceType: serviceRequests.maintenanceType,
        meterReading: serviceRequests.meterReading,
        createdAt: serviceRequests.createdAt,
        updatedAt: serviceRequests.updatedAt,
        completedAt: serviceRequests.completedAt
      })
      .from(serviceRequests)
      .where(and(eq(serviceRequests.id, id), eq(serviceRequests.tenantId, tenantId)));
    return request || undefined;
  }

  async getServiceRequestsByTechnician(technicianId: string, tenantId: string): Promise<ServiceRequest[]> {
    // Get requests where technician is currently assigned OR has worked on them (has logs)
    // Use a simpler approach with a union of two queries
    const assignedRequests = await db
      .select()
      .from(serviceRequests)
      .where(
        and(
          eq(serviceRequests.assignedTechnicianId, technicianId),
          eq(serviceRequests.tenantId, tenantId)
        )
      );

    // Get service request IDs where this technician has logged work
    const workedOnRequestIds = await db
      .selectDistinct({ serviceRequestId: technicianLogs.serviceRequestId })
      .from(technicianLogs)
      .where(
        and(
          eq(technicianLogs.technicianId, technicianId),
          eq(technicianLogs.tenantId, tenantId)
        )
      );

    // Get full service request details for worked-on requests
    const workedOnRequests = workedOnRequestIds.length > 0 
      ? await db
          .select()
          .from(serviceRequests)
          .where(
            and(
              sql`${serviceRequests.id} IN (${sql.join(workedOnRequestIds.map(r => sql`${r.serviceRequestId}`), sql`,`)})`,
              eq(serviceRequests.tenantId, tenantId)
            )
          )
      : [];

    // Combine and deduplicate results
    const allRequestIds = new Set();
    const combinedRequests = [];

    // Add assigned requests first
    for (const request of assignedRequests) {
      allRequestIds.add(request.id);
      combinedRequests.push(request);
    }

    // Add worked-on requests if not already included
    for (const request of workedOnRequests) {
      if (!allRequestIds.has(request.id)) {
        combinedRequests.push(request);
      }
    }

    return combinedRequests;
  }

  async createServiceRequest(insertServiceRequest: InsertServiceRequest): Promise<ServiceRequest> {
    // Generate simple ticket number like SR-A001
    const ticketNumber = await this.generateTicketNumber(insertServiceRequest.tenantId);
    
    const [serviceRequest] = await db
      .insert(serviceRequests)
      .values({
        ...insertServiceRequest,
        ticketNumber
      })
      .returning();
    return serviceRequest;
  }

  async lookupCustomerByChassisNumber(tenantId: string, chassisNumber: string): Promise<CustomerVehicle | undefined> {
    // Normalize chassis number to uppercase for consistent lookup
    const normalizedChassisNumber = chassisNumber.toUpperCase().trim();
    
    console.log(`Looking up chassis number: ${normalizedChassisNumber} for tenant: ${tenantId}`);
    
    // First, try to find the chassis number in the new consolidated customer_vehicles table for the specific tenant
    const customerVehicle = await this.getCustomerVehicleByChassisNumber(normalizedChassisNumber, tenantId);
    
    console.log(`CustomerVehicle lookup result:`, customerVehicle);
    
    if (customerVehicle) {
      return customerVehicle;
    }

    // Legacy: try to find the chassis number in the old vehicles table for the specific tenant
    const [vehicle] = await db
      .select()
      .from(vehicles)
      .where(and(eq(vehicles.tenantId, tenantId), eq(vehicles.chassisNumber, normalizedChassisNumber)));
    
    console.log(`Legacy vehicle lookup result:`, vehicle);
    
    if (vehicle?.customerId) {
      const [customer] = await db
        .select()
        .from(customers)
        .where(eq(customers.id, vehicle.customerId));
      console.log(`Customer from legacy vehicle:`, customer);
      
      // Convert to CustomerVehicle format for consistent return type
      if (customer) {
        return {
          id: vehicle.id, // Use vehicle ID as the combined record ID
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
          lastServiceDate: vehicle.lastServiceDate,
          createdAt: vehicle.createdAt,
          updatedAt: vehicle.updatedAt
        } as CustomerVehicle;
      }
    }
    
    // If not found in vehicles for the specific tenant, try service requests for the specific tenant
    const [serviceRequest] = await db
      .select()
      .from(serviceRequests)
      .where(and(eq(serviceRequests.tenantId, tenantId), eq(serviceRequests.chassisNumber, normalizedChassisNumber)));
    
    console.log(`Service request lookup result:`, serviceRequest);
    
    if (serviceRequest?.customerId) {
      const [customer] = await db
        .select()
        .from(customers)
        .where(eq(customers.id, serviceRequest.customerId));
      console.log(`Customer from service request:`, customer);
      
      // Convert to CustomerVehicle format
      if (customer) {
        return {
          id: serviceRequest.id, // Use service request ID as combined record ID
          tenantId: customer.tenantId,
          name: customer.name,
          phone: customer.phone,
          alternatePhone: customer.alternatePhone,
          email: customer.email,
          address: customer.address,
          village: customer.village,
          chassisNumber: serviceRequest.chassisNumber,
          engineNumber: null,
          model: null,
          hp: null,
          batteryNumber: null,
          yearOfPurchase: null,
          purchaseDate: null,
          warrantyMonths: 12,
          warrantyEndDate: null,
          lastServiceDate: null,
          createdAt: customer.createdAt,
          updatedAt: customer.updatedAt
        } as CustomerVehicle;
      }
    }
    
    // If service request exists but no customerId, create a pseudo-customer response from the service request data
    if (serviceRequest) {
      console.log(`Creating pseudo-customer from service request data`);
      return {
        id: serviceRequest.id,
        tenantId: serviceRequest.tenantId,
        name: serviceRequest.customerName,
        phone: serviceRequest.customerPhone || '',
        alternatePhone: serviceRequest.alternatePhone || null,
        email: null,
        address: serviceRequest.currentLocation || '',
        village: null,
        chassisNumber: serviceRequest.chassisNumber,
        engineNumber: null,
        model: null,
        hp: null,
        batteryNumber: null,
        yearOfPurchase: null,
        purchaseDate: null,
        warrantyMonths: 12,
        warrantyEndDate: null,
        lastServiceDate: null,
        createdAt: serviceRequest.createdAt,
        updatedAt: serviceRequest.updatedAt
      } as CustomerVehicle;
    }

    // If not found in specific tenant, try global lookup across all tenants
    console.log(`Tenant-specific lookup failed - attempting global chassis lookup`);
    
    // Try to find chassis number in any tenant's vehicles table
    const [globalVehicle] = await db
      .select()
      .from(vehicles)
      .where(eq(vehicles.chassisNumber, normalizedChassisNumber));
    
    console.log(`Global vehicle lookup result:`, globalVehicle);
    
    if (globalVehicle?.customerId) {
      const [customer] = await db
        .select()
        .from(customers)
        .where(eq(customers.id, globalVehicle.customerId));
      console.log(`Customer from global vehicle lookup:`, customer);
      
      // Convert to CustomerVehicle format for consistent return type
      if (customer) {
        return {
          id: globalVehicle.id, // Use vehicle ID as the combined record ID
          tenantId: customer.tenantId,
          name: customer.name,
          phone: customer.phone,
          alternatePhone: customer.alternatePhone,
          email: customer.email,
          address: customer.address,
          village: customer.village,
          chassisNumber: globalVehicle.chassisNumber,
          engineNumber: globalVehicle.engineNumber,
          model: globalVehicle.model,
          hp: globalVehicle.hp,
          batteryNumber: globalVehicle.batteryNumber,
          yearOfPurchase: globalVehicle.yearOfPurchase,
          purchaseDate: globalVehicle.purchaseDate,
          warrantyMonths: globalVehicle.warrantyMonths,
          warrantyEndDate: globalVehicle.warrantyEndDate,
          lastServiceDate: globalVehicle.lastServiceDate,
          createdAt: globalVehicle.createdAt,
          updatedAt: globalVehicle.updatedAt
        } as CustomerVehicle;
      }
    }
    
    // Try to find in any tenant's service requests
    const [globalServiceRequest] = await db
      .select()
      .from(serviceRequests)
      .where(eq(serviceRequests.chassisNumber, normalizedChassisNumber));
    
    console.log(`Global service request lookup result:`, globalServiceRequest);
    
    if (globalServiceRequest?.customerId) {
      const [customer] = await db
        .select()
        .from(customers)
        .where(eq(customers.id, globalServiceRequest.customerId));
      console.log(`Customer from global service request:`, customer);
      
      // Convert to CustomerVehicle format
      if (customer) {
        return {
          id: globalServiceRequest.id, // Use service request ID as combined record ID
          tenantId: customer.tenantId,
          name: customer.name,
          phone: customer.phone,
          alternatePhone: customer.alternatePhone,
          email: customer.email,
          address: customer.address,
          village: customer.village,
          chassisNumber: globalServiceRequest.chassisNumber,
          engineNumber: null,
          model: null,
          hp: null,
          batteryNumber: null,
          yearOfPurchase: null,
          purchaseDate: null,
          warrantyMonths: 12,
          warrantyEndDate: null,
          lastServiceDate: null,
          createdAt: customer.createdAt,
          updatedAt: customer.updatedAt
        } as CustomerVehicle;
      }
    }
    
    // If global service request exists but no customerId, create pseudo-customer
    if (globalServiceRequest) {
      console.log(`Creating pseudo-customer from global service request data`);
      return {
        id: globalServiceRequest.id,
        tenantId: globalServiceRequest.tenantId,
        name: globalServiceRequest.customerName,
        phone: globalServiceRequest.customerPhone || '',
        alternatePhone: globalServiceRequest.alternatePhone || null,
        email: null,
        address: globalServiceRequest.currentLocation || '',
        village: null,
        chassisNumber: globalServiceRequest.chassisNumber,
        engineNumber: null,
        model: null,
        hp: null,
        batteryNumber: null,
        yearOfPurchase: null,
        purchaseDate: null,
        warrantyMonths: 12,
        warrantyEndDate: null,
        lastServiceDate: null,
        createdAt: globalServiceRequest.createdAt,
        updatedAt: globalServiceRequest.updatedAt
      } as CustomerVehicle;
    }
    
    console.log(`No customer found for chassis number: ${normalizedChassisNumber}`);
    return undefined;
  }

  async createCustomerServiceRequest(data: any, requestedTenantId: string): Promise<ServiceRequest> {
    // Normalize chassis number for consistent lookup
    const normalizedChassisNumber = data.chassisNumber?.toUpperCase().trim();
    
    // Try to find existing customer-vehicle by chassis number first (global lookup)
    const existingCustomerVehicle = await this.lookupCustomerByChassisNumber(requestedTenantId, normalizedChassisNumber);
    
    // Determine the actual tenant to use - if customer exists, use their tenant
    // This eliminates dev/prod tenant differences
    const actualTenantId = existingCustomerVehicle?.tenantId || requestedTenantId;
    console.log(`Using actual tenant for service request: ${actualTenantId} (requested: ${requestedTenantId})`);
    
    // Generate ticket number for the actual tenant
    const ticketNumber = await this.generateTicketNumber(actualTenantId);
    
    // Check warranty status: 800km OR 1 year from purchase date
    let warrantyStatus = "unknown";
    
    if (existingCustomerVehicle?.purchaseDate) {
      const purchaseDate = new Date(existingCustomerVehicle.purchaseDate);
      const oneYearFromPurchase = new Date(purchaseDate);
      oneYearFromPurchase.setFullYear(oneYearFromPurchase.getFullYear() + 1);
      
      const now = new Date();
      const kmsDriven = data.kmsDriven || 0;
      
      // Warranty is active if BOTH conditions are met: < 800km AND < 1 year
      if (kmsDriven < 800 && now <= oneYearFromPurchase) {
        warrantyStatus = "active";
      } else {
        warrantyStatus = "expired";
      }
    }
    
    // Use customer data from lookup if available, otherwise use provided data
    const customerName = existingCustomerVehicle?.name || data.customerName;
    const customerPhone = existingCustomerVehicle?.phone || data.customerPhone;
    const currentLocation = existingCustomerVehicle?.address || data.currentLocation || "";
    
    const [serviceRequest] = await db
      .insert(serviceRequests)
      .values({
        tenantId: actualTenantId, // Use the actual tenant, not the requested one
        ticketNumber,
        customerName,
        chassisNumber: normalizedChassisNumber,
        customerVehicleId: existingCustomerVehicle?.id || null, // New consolidated reference
        customerId: null, // Legacy - will be null since we're using consolidated table
        vehicleId: null, // Legacy - will be null since we're using consolidated table
        type: data.type,
        description: data.description,
        currentLocation,
        customerPhone,
        alternatePhone: data.alternatePhone || existingCustomerVehicle?.alternatePhone,
        meterReading: data.kmsDriven, // Use meterReading instead of kmsDriven
        warrantyStatus,
        status: "pending"
      })
      .returning();
    return serviceRequest;
  }

  private async generateTicketNumber(tenantId: string): Promise<string> {
    // Use a transaction to ensure no duplicates
    let attempts = 0;
    const maxAttempts = 5;
    
    while (attempts < maxAttempts) {
      try {
        // Get the highest existing ticket number to prevent duplicates
        const existingTickets = await db
          .select({ ticketNumber: serviceRequests.ticketNumber })
          .from(serviceRequests)
          .where(
            and(
              eq(serviceRequests.tenantId, tenantId),
              sql`${serviceRequests.ticketNumber} LIKE 'SR-%'`
            )
          )
          .orderBy(sql`${serviceRequests.ticketNumber} DESC`)
          .limit(1);
        
        let nextNumber = 1;
        
        if (existingTickets.length > 0) {
          const lastTicket = existingTickets[0].ticketNumber;
          // Parse ticket number like SR-A001, SR-B002, etc.
          const match = lastTicket.match(/SR-([A-Z])(\d{3})/);
          if (match) {
            const letter = match[1];
            const number = parseInt(match[2]);
            const letterIndex = letter.charCodeAt(0) - 65; // A=0, B=1, etc.
            const currentTotal = letterIndex * 999 + number;
            nextNumber = currentTotal + 1;
          }
        }
        
        // Convert number to letter-number format (A001, A002, ..., A999, B001, B002, etc.)
        const letterIndex = Math.floor((nextNumber - 1) / 999);
        const numberPart = ((nextNumber - 1) % 999) + 1;
        const letter = String.fromCharCode(65 + letterIndex); // A, B, C, etc.
        const paddedNumber = numberPart.toString().padStart(3, '0');
        
        const proposedTicket = `SR-${letter}${paddedNumber}`;
        
        // Check if this ticket already exists (extra safety)
        const existing = await db
          .select({ ticketNumber: serviceRequests.ticketNumber })
          .from(serviceRequests)
          .where(
            and(
              eq(serviceRequests.tenantId, tenantId),
              eq(serviceRequests.ticketNumber, proposedTicket)
            )
          )
          .limit(1);
        
        if (existing.length === 0) {
          return proposedTicket;
        }
        
        // If ticket exists, add a random suffix and try again
        const randomSuffix = Math.floor(Math.random() * 99).toString().padStart(2, '0');
        return `SR-${letter}${paddedNumber}-${randomSuffix}`;
        
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) {
          // Fallback to timestamp-based ID
          const timestamp = Date.now().toString().slice(-6);
          return `SR-T${timestamp}`;
        }
        // Wait a bit before retry
        await new Promise(resolve => setTimeout(resolve, 10 * attempts));
      }
    }
    
    // Final fallback
    return `SR-${Date.now().toString().slice(-6)}`;
  }

  async getVehicleByChassisNumber(chassisNumber: string, tenantId: string): Promise<Vehicle | undefined> {
    // Normalize chassis number for consistent lookup
    const normalizedChassisNumber = chassisNumber.toUpperCase().trim();
    
    const [vehicle] = await db.select().from(vehicles).where(
      and(
        eq(vehicles.chassisNumber, normalizedChassisNumber),
        eq(vehicles.tenantId, tenantId)
      )
    );
    return vehicle || undefined;
  }

  async updateServiceRequest(id: string, updateData: Partial<InsertServiceRequest>, tenantId: string): Promise<ServiceRequest | undefined> {
    // Remove undefined/null values and handle timestamps properly
    const cleanedData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== undefined && value !== null)
    );
    
    // Remove timestamp fields that come from the frontend to avoid conversion issues
    // These should only be set by specific backend operations
    delete cleanedData.createdAt;
    delete cleanedData.updatedAt;
    delete cleanedData.completedAt;
    
    // If we're marking as completed, add completion timestamp
    if (cleanedData.status === 'completed') {
      cleanedData.completedAt = new Date();
    }
    
    const [updatedRequest] = await db
      .update(serviceRequests)
      .set(cleanedData)
      .where(and(eq(serviceRequests.id, id), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    return updatedRequest || undefined;
  }

  async updateServiceRequestStatus(id: string, status: string, tenantId: string): Promise<ServiceRequest | undefined> {
    const updateData: any = { status: status as any };
    
    // If marking as completed, add completion timestamp  
    if (status === 'completed') {
      updateData.completedAt = new Date();
    }
    
    const [updatedRequest] = await db
      .update(serviceRequests)
      .set(updateData)
      .where(and(eq(serviceRequests.id, id), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    return updatedRequest || undefined;
  }

  async deleteServiceRequest(id: string, tenantId: string): Promise<boolean> {
    try {
      // Delete related records first (cascade delete)
      // Delete related media files
      await db.delete(media).where(eq(media.serviceRequestId, id));
      
      // Delete technician logs
      await db.delete(technicianLogs).where(eq(technicianLogs.serviceRequestId, id));
      
      // Delete job cards
      await db.delete(jobCards).where(eq(jobCards.serviceRequestId, id));
      
      // Delete service parts usage records
      await db.delete(servicePartsUsage).where(eq(servicePartsUsage.serviceRequestId, id));
      
      // Delete the service request itself
      const result = await db
        .delete(serviceRequests)
        .where(and(eq(serviceRequests.id, id), eq(serviceRequests.tenantId, tenantId)));
      
      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error('Error deleting service request:', error);
      return false;
    }
  }

  async assignTechnician(requestId: string, technicianId: string, tenantId: string): Promise<ServiceRequest | undefined> {
    // Get current request to check existing technicians
    const currentRequest = await this.getServiceRequest(requestId, tenantId);
    if (!currentRequest) return undefined;

    let assignedTechnicians: string[] = [];
    try {
      assignedTechnicians = JSON.parse(currentRequest.assignedTechnicians || "[]");
    } catch (e) {
      assignedTechnicians = [];
    }

    // Add technician if not already assigned
    if (!assignedTechnicians.includes(technicianId)) {
      assignedTechnicians.push(technicianId);
    }

    const [updatedRequest] = await db
      .update(serviceRequests)
      .set({ 
        assignedTechnicianId: technicianId, // Keep for backward compatibility
        assignedTechnicians: JSON.stringify(assignedTechnicians),
        status: "assigned" as any
      })
      .where(and(eq(serviceRequests.id, requestId), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    return updatedRequest || undefined;
  }

  async reassignTechnicians(requestId: string, technicianIds: string[], tenantId: string): Promise<ServiceRequest | undefined> {
    const primaryTechnicianId = technicianIds.length > 0 ? technicianIds[0] : null;
    
    const [updatedRequest] = await db
      .update(serviceRequests)
      .set({ 
        assignedTechnicianId: primaryTechnicianId, // Primary technician for backward compatibility
        assignedTechnicians: JSON.stringify(technicianIds),
        status: technicianIds.length > 0 ? "assigned" as any : "approved" as any
      })
      .where(and(eq(serviceRequests.id, requestId), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    return updatedRequest || undefined;
  }

  async sendForManufacturerApproval(requestId: string, tenantId: string): Promise<ServiceRequest | undefined> {
    const [updatedRequest] = await db
      .update(serviceRequests)
      .set({ 
        status: "pending_manufacturer_approval" as any
      })
      .where(and(eq(serviceRequests.id, requestId), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    return updatedRequest || undefined;
  }

  // Customers
  async getCustomersByTenant(tenantId: string): Promise<(Customer & { vehicles?: any[] })[]> {
    const customerList = await db.select().from(customers).where(eq(customers.tenantId, tenantId));
    
    // Fetch vehicles for each customer
    const customersWithVehicles = await Promise.all(
      customerList.map(async (customer) => {
        const customerVehicles = await db.select().from(vehicles).where(eq(vehicles.customerId, customer.id));
        return {
          ...customer,
          vehicles: customerVehicles
        };
      })
    );
    
    return customersWithVehicles;
  }

  async createCustomer(insertCustomer: InsertCustomer & { vehicles?: any[] }): Promise<Customer> {
    const { vehicles: vehicleList, ...customerData } = insertCustomer;
    
    const [customer] = await db
      .insert(customers)
      .values(customerData)
      .returning();
    
    // Create vehicles if provided
    if (vehicleList && vehicleList.length > 0) {
      const vehicleData = vehicleList
        .filter(v => v.chassisNumber && v.chassisNumber.trim() !== '') // Only create vehicles with non-empty chassis numbers
        .map(vehicle => ({
          ...vehicle,
          customerId: customer.id,
          tenantId: customerData.tenantId as string,
        }));
      
      if (vehicleData.length > 0) {
        await db.insert(vehicles).values(vehicleData);
      }
    }
    
    return customer;
  }

  async updateCustomer(id: string, updateData: Partial<InsertCustomer> & { vehicles?: any[] }, tenantId: string): Promise<Customer | undefined> {
    const { vehicles: vehicleList, ...customerData } = updateData;
    
    const [updatedCustomer] = await db
      .update(customers)
      .set(customerData)
      .where(and(eq(customers.id, id), eq(customers.tenantId, tenantId)))
      .returning();
    
    // Update vehicles if provided - use a simple replace approach
    if (vehicleList !== undefined) {
      // Get existing vehicles for this customer
      const existingVehicles = await db.select().from(vehicles).where(eq(vehicles.customerId, id));
      
      // Delete existing vehicles that are not referenced by service requests
      for (const existingVehicle of existingVehicles) {
        const referencedInRequests = await db.select().from(serviceRequests)
          .where(eq(serviceRequests.vehicleId, existingVehicle.id));
        
        if (referencedInRequests.length === 0) {
          await db.delete(vehicles).where(eq(vehicles.id, existingVehicle.id));
        }
      }
      
      // Insert new vehicles (only ones with chassis numbers)
      const validVehicles = vehicleList.filter(v => v.chassisNumber && v.chassisNumber.trim() !== '');
      
      if (validVehicles.length > 0) {
        const vehicleData = validVehicles.map(vehicle => ({
          ...vehicle,
          customerId: id,
          tenantId,
        }));
        
        await db.insert(vehicles).values(vehicleData);
      }
    }
    
    return updatedCustomer || undefined;
  }

  async deleteCustomer(id: string, tenantId: string): Promise<boolean> {
    try {
      // Start a transaction to ensure all deletions succeed or fail together
      const result = await db.transaction(async (tx) => {
        // 1. First, get all vehicles for this customer
        const customerVehicles = await tx
          .select()
          .from(vehicles)
          .where(and(eq(vehicles.customerId, id), eq(vehicles.tenantId, tenantId)));

        // 2. For each vehicle, delete all related records in order
        for (const vehicle of customerVehicles) {
          // Delete media files for service requests related to this vehicle
          await tx
            .delete(media)
            .where(
              and(
                eq(media.tenantId, tenantId),
                inArray(
                  media.serviceRequestId,
                  tx
                    .select({ id: serviceRequests.id })
                    .from(serviceRequests)
                    .where(eq(serviceRequests.vehicleId, vehicle.id))
                )
              )
            );

          // Delete technician logs for service requests related to this vehicle
          await tx
            .delete(technicianLogs)
            .where(
              and(
                eq(technicianLogs.tenantId, tenantId),
                inArray(
                  technicianLogs.serviceRequestId,
                  tx
                    .select({ id: serviceRequests.id })
                    .from(serviceRequests)
                    .where(eq(serviceRequests.vehicleId, vehicle.id))
                )
              )
            );

          // Delete service parts usage for service requests related to this vehicle
          await tx
            .delete(servicePartsUsage)
            .where(
              and(
                eq(servicePartsUsage.tenantId, tenantId),
                inArray(
                  servicePartsUsage.serviceRequestId,
                  tx
                    .select({ id: serviceRequests.id })
                    .from(serviceRequests)
                    .where(eq(serviceRequests.vehicleId, vehicle.id))
                )
              )
            );

          // Delete job cards for service requests related to this vehicle
          await tx
            .delete(jobCards)
            .where(
              and(
                eq(jobCards.tenantId, tenantId),
                inArray(
                  jobCards.serviceRequestId,
                  tx
                    .select({ id: serviceRequests.id })
                    .from(serviceRequests)
                    .where(eq(serviceRequests.vehicleId, vehicle.id))
                )
              )
            );

          // Delete service requests for this vehicle
          await tx
            .delete(serviceRequests)
            .where(and(eq(serviceRequests.vehicleId, vehicle.id), eq(serviceRequests.tenantId, tenantId)));
        }

        // 3. Delete all service requests directly referencing this customer (if any)
        await tx
          .delete(serviceRequests)
          .where(and(eq(serviceRequests.customerId, id), eq(serviceRequests.tenantId, tenantId)));

        // 4. Delete all vehicles for this customer
        await tx
          .delete(vehicles)
          .where(and(eq(vehicles.customerId, id), eq(vehicles.tenantId, tenantId)));

        // 5. Finally, delete the customer
        const deleteResult = await tx
          .delete(customers)
          .where(and(eq(customers.id, id), eq(customers.tenantId, tenantId)));

        return deleteResult;
      });

      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error("Error deleting customer:", error);
      throw error;
    }
  }

  // Inventory
  async getInventoryByTenant(tenantId: string): Promise<Inventory[]> {
    return await db.select().from(inventory).where(eq(inventory.tenantId, tenantId));
  }

  async createInventoryItem(insertInventory: InsertInventory): Promise<Inventory> {
    const [inventoryItem] = await db
      .insert(inventory)
      .values(insertInventory)
      .returning();
    return inventoryItem;
  }

  // Approvals for manufacturer
  async getServiceRequestsForManufacturerApproval(tenantId: string): Promise<ServiceRequest[]> {
    return await db.select()
      .from(serviceRequests)
      .where(and(
        eq(serviceRequests.tenantId, tenantId),
        or(
          eq(serviceRequests.status, "pending_manufacturer_approval" as any),
          eq(serviceRequests.status, "approved" as any),
          eq(serviceRequests.status, "cancelled" as any)
        )
      ));
  }

  async approveServiceRequest(id: string, tenantId: string): Promise<ServiceRequest | undefined> {
    // First check if this request has parts usage that needs approval
    const partsUsage = await db
      .select()
      .from(servicePartsUsage)
      .where(eq(servicePartsUsage.serviceRequestId, id))
      .limit(1);
    
    let newStatus = "approved" as any;
    
    if (partsUsage.length > 0) {
      // If there are parts, set to awaiting warehouse
      newStatus = "awaiting_parts" as any;
      
      // Update parts usage to awaiting warehouse distribution status
      await db
        .update(servicePartsUsage)
        .set({ 
          status: "awaiting_warehouse_distribution" as any,
          manufacturerApprovedAt: new Date()
        })
        .where(eq(servicePartsUsage.serviceRequestId, id));
        
      console.log(`✅ Parts approved for service request ${id} - ${partsUsage.length} parts set to awaiting warehouse distribution`);
    }
    
    const [updatedRequest] = await db
      .update(serviceRequests)
      .set({ status: newStatus })
      .where(and(eq(serviceRequests.id, id), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    
    return updatedRequest || undefined;
  }

  // Service Parts Usage methods
  async createServicePartsUsage(data: any): Promise<any> {
    const [partsUsage] = await db
      .insert(servicePartsUsage)
      .values(data)
      .returning();
    return partsUsage;
  }

  async deleteServicePartsUsageByJobCard(jobCardId: string, tenantId: string): Promise<void> {
    await db
      .delete(servicePartsUsage)
      .where(and(
        eq(servicePartsUsage.jobCardId, jobCardId),
        eq(servicePartsUsage.tenantId, tenantId)
      ));
  }

  async getServicePartsUsageByServiceRequest(serviceRequestId: string, tenantId: string): Promise<any[]> {
    return await db
      .select({
        id: servicePartsUsage.id,
        partNumber: servicePartsUsage.partNumber,
        partName: servicePartsUsage.partName,
        quantity: servicePartsUsage.quantity,
        status: servicePartsUsage.status,
        notes: servicePartsUsage.notes,
        createdAt: servicePartsUsage.createdAt
      })
      .from(servicePartsUsage)
      .where(and(
        eq(servicePartsUsage.serviceRequestId, serviceRequestId),
        eq(servicePartsUsage.tenantId, tenantId)
      ));
  }



  async rejectServiceRequest(id: string, tenantId: string): Promise<ServiceRequest | undefined> {
    const [updatedRequest] = await db
      .update(serviceRequests)
      .set({ status: "cancelled" as any })
      .where(and(eq(serviceRequests.id, id), eq(serviceRequests.tenantId, tenantId)))
      .returning();
    return updatedRequest || undefined;
  }

  // Media for service requests
  async getMediaByServiceRequest(serviceRequestId: string, tenantId: string): Promise<Media[]> {
    return await db.select()
      .from(media)
      .where(and(
        eq(media.serviceRequestId, serviceRequestId),
        eq(media.tenantId, tenantId)
      ));
  }

  async createMediaForServiceRequest(insertMedia: InsertMedia): Promise<Media> {
    const [mediaRecord] = await db
      .insert(media)
      .values(insertMedia)
      .returning();
    return mediaRecord;
  }

  async getMediaById(mediaId: string): Promise<Media | undefined> {
    const [mediaRecord] = await db.select()
      .from(media)
      .where(eq(media.id, mediaId));
    return mediaRecord || undefined;
  }

  // Employee Evaluations
  async createEmployeeEvaluation(data: InsertEmployeeEvaluation): Promise<EmployeeEvaluation> {
    const [evaluation] = await db
      .insert(employeeEvaluations)
      .values(data)
      .returning();
    return evaluation;
  }

  async getEmployeeEvaluations(tenantId: string): Promise<EmployeeEvaluation[]> {
    return await db.select().from(employeeEvaluations).where(eq(employeeEvaluations.tenantId, tenantId));
  }

  async getEmployeeEvaluationById(id: string, tenantId: string): Promise<EmployeeEvaluation | undefined> {
    const [evaluation] = await db
      .select()
      .from(employeeEvaluations)
      .where(and(eq(employeeEvaluations.id, id), eq(employeeEvaluations.tenantId, tenantId)));
    return evaluation || undefined;
  }

  async updateEmployeeEvaluation(id: string, data: Partial<InsertEmployeeEvaluation>, tenantId: string): Promise<EmployeeEvaluation | undefined> {
    const [evaluation] = await db
      .update(employeeEvaluations)
      .set(data)
      .where(and(eq(employeeEvaluations.id, id), eq(employeeEvaluations.tenantId, tenantId)))
      .returning();
    return evaluation || undefined;
  }

  async deleteEmployeeEvaluation(id: string, tenantId: string): Promise<void> {
    await db.delete(employeeEvaluations).where(and(eq(employeeEvaluations.id, id), eq(employeeEvaluations.tenantId, tenantId)));
  }

  async getEmployeeEvaluationsByEmployee(employeeId: string, tenantId: string): Promise<EmployeeEvaluation[]> {
    return await db
      .select()
      .from(employeeEvaluations)
      .where(and(eq(employeeEvaluations.employeeId, employeeId), eq(employeeEvaluations.tenantId, tenantId)));
  }

  // Technician Logs
  async createTechnicianLog(data: InsertTechnicianLog): Promise<TechnicianLog> {
    const [log] = await db
      .insert(technicianLogs)
      .values(data)
      .returning();
    return log;
  }

  async getTechnicianLogsByRequest(serviceRequestId: string, tenantId: string): Promise<TechnicianLog[]> {
    return await db
      .select()
      .from(technicianLogs)
      .where(and(eq(technicianLogs.serviceRequestId, serviceRequestId), eq(technicianLogs.tenantId, tenantId)));
  }

  async getTechnicianWorkAnalytics(tenantId: string, startDate: Date, endDate: Date): Promise<any> {
    // Get technician work summary
    const workSummary = await db
      .select({
        technicianId: technicianLogs.technicianId,
        technicianName: users.fullName,
        totalHours: sql<number>`COALESCE(SUM(${technicianLogs.timeSpent}), 0) / 60.0`,
        totalRequests: sql<number>`COUNT(DISTINCT ${technicianLogs.serviceRequestId})`,
        avgHoursPerRequest: sql<number>`COALESCE(AVG(${technicianLogs.timeSpent}), 0) / 60.0`
      })
      .from(technicianLogs)
      .leftJoin(users, eq(technicianLogs.technicianId, users.id))
      .where(and(
        eq(technicianLogs.tenantId, tenantId),
        sql`${technicianLogs.createdAt} >= ${startDate}`,
        sql`${technicianLogs.createdAt} <= ${endDate}`
      ))
      .groupBy(technicianLogs.technicianId, users.fullName);

    // Get daily work breakdown for each technician
    const dailyBreakdown = await db
      .select({
        technicianId: technicianLogs.technicianId,
        date: sql<string>`DATE(${technicianLogs.createdAt})`,
        hours: sql<number>`SUM(${technicianLogs.timeSpent}) / 60.0`,
        requests: sql<number>`COUNT(DISTINCT ${technicianLogs.serviceRequestId})`
      })
      .from(technicianLogs)
      .where(and(
        eq(technicianLogs.tenantId, tenantId),
        sql`${technicianLogs.createdAt} >= ${startDate}`,
        sql`${technicianLogs.createdAt} <= ${endDate}`
      ))
      .groupBy(technicianLogs.technicianId, sql`DATE(${technicianLogs.createdAt})`)
      .orderBy(sql`DATE(${technicianLogs.createdAt})`);

    // Get recent work logs
    const recentLogs = await db
      .select({
        id: technicianLogs.id,
        technicianId: technicianLogs.technicianId,
        technicianName: users.fullName,
        serviceRequestId: technicianLogs.serviceRequestId,
        ticketNumber: serviceRequests.ticketNumber,
        workDescription: technicianLogs.workDescription,
        timeSpent: technicianLogs.timeSpent,
        createdAt: technicianLogs.createdAt
      })
      .from(technicianLogs)
      .leftJoin(users, eq(technicianLogs.technicianId, users.id))
      .leftJoin(serviceRequests, eq(technicianLogs.serviceRequestId, serviceRequests.id))
      .where(and(
        eq(technicianLogs.tenantId, tenantId),
        sql`${technicianLogs.createdAt} >= ${startDate}`,
        sql`${technicianLogs.createdAt} <= ${endDate}`
      ))
      .orderBy(sql`${technicianLogs.createdAt} DESC`)
      .limit(50);

    return {
      summary: workSummary,
      dailyBreakdown,
      recentLogs,
      period: { startDate, endDate }
    };
  }

  // Job Cards
  async getJobCardsByTenant(tenantId: string): Promise<any[]> {
    return await db
      .select({
        id: jobCards.id,
        serviceRequestId: jobCards.serviceRequestId,
        issuesReported: jobCards.issuesReported,
        estimatedHours: jobCards.estimatedHours,
        status: jobCards.status,
        assignedTechnicianId: jobCards.assignedTechnicianId,
        createdAt: jobCards.createdAt,
        ticketNumber: serviceRequests.ticketNumber,
        // Get customer data from consolidated table first, then legacy tables, then service request
        customerName: sql`COALESCE(${customerVehicles.name}, ${customers.name}, ${serviceRequests.customerName})`.as('customerName'),
        customerPhone: sql`COALESCE(${customerVehicles.phone}, ${customers.phone}, ${serviceRequests.customerPhone})`.as('customerPhone'),
        customerVillage: sql`COALESCE(${customerVehicles.village}, ${customers.village})`.as('customerVillage'),
        // Get vehicle data from consolidated table first, then legacy tables, then service request  
        vehicleModel: sql`COALESCE(${customerVehicles.model}, ${vehicles.model})`.as('vehicleModel'),
        chassisNumber: sql`COALESCE(${customerVehicles.chassisNumber}, ${vehicles.chassisNumber}, ${serviceRequests.chassisNumber})`.as('chassisNumber'),
        engineNumber: sql`COALESCE(${customerVehicles.engineNumber}, ${vehicles.engineNumber})`.as('engineNumber'),
        batteryNumber: sql`COALESCE(${customerVehicles.batteryNumber}, ${vehicles.batteryNumber})`.as('batteryNumber'),
        hp: sql`COALESCE(${customerVehicles.hp}, ${vehicles.hp})`.as('hp'),
        lastServiceDate: sql`COALESCE(${customerVehicles.lastServiceDate}, ${vehicles.lastServiceDate})`.as('lastServiceDate'),
        meterReading: jobCards.meterReading,
        technicianName: users.fullName,
        serviceType: serviceRequests.serviceType,
        maintenanceType: serviceRequests.maintenanceType,
        jobCardNumber: jobCards.jobCardNumber,
        workInstructions: jobCards.workInstructions,
        // Job card specific fields for printing
        trackNumber: jobCards.trackNumber,
        meterSealAvailable: jobCards.meterSealAvailable,
        fuelTankLevel: jobCards.fuelTankLevel,
        sideDoorsHandOver: jobCards.sideDoorsHandOver,
        toolBoxHandOver: jobCards.toolBoxHandOver,
        videoTaken: jobCards.videoTaken,
        cutterBarSection: jobCards.cutterBarSection,
        feederBoxSection: jobCards.feederBoxSection,
        threshingSection: jobCards.threshingSection,
        sieveBoxAndAugers: jobCards.sieveBoxAndAugers,
        grainTankAndAugers: jobCards.grainTankAndAugers,
        chassisSection: jobCards.chassisSection,
        engineSection: jobCards.engineSection,
        bodyParts: jobCards.bodyParts,
        otherComplaints: jobCards.otherComplaints,
        partsUsage: jobCards.partsUsage
      })
      .from(jobCards)
      .leftJoin(serviceRequests, eq(jobCards.serviceRequestId, serviceRequests.id))
      .leftJoin(customerVehicles, eq(serviceRequests.customerVehicleId, customerVehicles.id))
      .leftJoin(customers, eq(serviceRequests.customerId, customers.id))
      .leftJoin(vehicles, eq(serviceRequests.vehicleId, vehicles.id))
      .leftJoin(users, eq(jobCards.assignedTechnicianId, users.id))
      .where(eq(jobCards.tenantId, tenantId))
      .orderBy(desc(jobCards.createdAt));
  }

  async createJobCard(insertJobCard: any, createdBy: string): Promise<JobCard> {
    const jobCardData = {
      tenantId: insertJobCard.tenantId,
      serviceRequestId: insertJobCard.serviceRequestId,
      jobCardNumber: insertJobCard.jobCardNumber,
      issuesReported: insertJobCard.issuesReported,
      estimatedHours: insertJobCard.estimatedHours,
      assignedTechnicianId: insertJobCard.assignedTechnicianId,
      workInstructions: insertJobCard.workInstructions,
      createdBy,
      status: 'created' as const,
      // Optional fields
      ...(insertJobCard.meterReading !== undefined && { meterReading: insertJobCard.meterReading }),
      ...(insertJobCard.serviceType && { serviceType: insertJobCard.serviceType }),
      ...(insertJobCard.trackNumber && { trackNumber: insertJobCard.trackNumber }),
      ...(insertJobCard.meterSealAvailable !== undefined && { meterSealAvailable: insertJobCard.meterSealAvailable }),
      ...(insertJobCard.fuelTankLevel && { fuelTankLevel: insertJobCard.fuelTankLevel }),
      ...(insertJobCard.sideDoorsHandOver !== undefined && { sideDoorsHandOver: insertJobCard.sideDoorsHandOver }),
      ...(insertJobCard.toolBoxHandOver !== undefined && { toolBoxHandOver: insertJobCard.toolBoxHandOver }),
      ...(insertJobCard.videoTaken !== undefined && { videoTaken: insertJobCard.videoTaken }),
      ...(insertJobCard.cutterBarSection && { cutterBarSection: insertJobCard.cutterBarSection }),
      ...(insertJobCard.feederBoxSection && { feederBoxSection: insertJobCard.feederBoxSection }),
      ...(insertJobCard.threshingSection && { threshingSection: insertJobCard.threshingSection }),
      ...(insertJobCard.sieveBoxAndAugers && { sieveBoxAndAugers: insertJobCard.sieveBoxAndAugers }),
      ...(insertJobCard.grainTankAndAugers && { grainTankAndAugers: insertJobCard.grainTankAndAugers }),
      ...(insertJobCard.chassisSection && { chassisSection: insertJobCard.chassisSection }),
      ...(insertJobCard.engineSection && { engineSection: insertJobCard.engineSection }),
      ...(insertJobCard.bodyParts && { bodyParts: insertJobCard.bodyParts }),
      ...(insertJobCard.otherComplaints && { otherComplaints: insertJobCard.otherComplaints }),
      ...(insertJobCard.partsUsage && { partsUsage: insertJobCard.partsUsage })
    };

    const [jobCard] = await db
      .insert(jobCards)
      .values(jobCardData)
      .returning();
    return jobCard;
  }

  async updateJobCard(jobCardId: string, updateData: any, tenantId: string): Promise<JobCard | null> {
    const [jobCard] = await db
      .update(jobCards)
      .set(updateData)
      .where(and(eq(jobCards.id, jobCardId), eq(jobCards.tenantId, tenantId)))
      .returning();
    return jobCard || null;
  }

  async getJobCardByServiceRequest(serviceRequestId: string, tenantId: string): Promise<any | null> {
    const supervisors = alias(users, 'supervisors');
    
    const [jobCard] = await db
      .select({
        id: jobCards.id,
        tenantId: jobCards.tenantId,
        serviceRequestId: jobCards.serviceRequestId,
        jobCardNumber: jobCards.jobCardNumber,
        issuesReported: jobCards.issuesReported,
        estimatedHours: jobCards.estimatedHours,
        status: jobCards.status,
        createdBy: jobCards.createdBy,
        assignedTechnicianId: jobCards.assignedTechnicianId,
        workInstructions: jobCards.workInstructions,
        meterReading: jobCards.meterReading,
        serviceType: jobCards.serviceType,
        trackNumber: jobCards.trackNumber,
        meterSealAvailable: jobCards.meterSealAvailable,
        fuelTankLevel: jobCards.fuelTankLevel,
        sideDoorsHandOver: jobCards.sideDoorsHandOver,
        toolBoxHandOver: jobCards.toolBoxHandOver,
        videoTaken: jobCards.videoTaken,
        cutterBarSection: jobCards.cutterBarSection,
        feederBoxSection: jobCards.feederBoxSection,
        threshingSection: jobCards.threshingSection,
        sieveBoxAndAugers: jobCards.sieveBoxAndAugers,
        grainTankAndAugers: jobCards.grainTankAndAugers,
        chassisSection: jobCards.chassisSection,
        engineSection: jobCards.engineSection,
        bodyParts: jobCards.bodyParts,
        otherComplaints: jobCards.otherComplaints,
        partsUsage: jobCards.partsUsage,
        createdAt: jobCards.createdAt,
        updatedAt: jobCards.updatedAt,
        technicianName: users.fullName,
        supervisorName: supervisors.fullName
      })
      .from(jobCards)
      .leftJoin(users, eq(jobCards.assignedTechnicianId, users.id))
      .leftJoin(supervisors, eq(jobCards.createdBy, supervisors.id))
      .where(and(eq(jobCards.serviceRequestId, serviceRequestId), eq(jobCards.tenantId, tenantId)));
    return jobCard || null;
  }

  async closeJobCard(jobCardId: string, tenantId: string): Promise<JobCard> {
    // TODO: Add audit trail validation
    const [jobCard] = await db
      .update(jobCards)
      .set({ 
        status: 'completed',
        updatedAt: new Date()
      })
      .where(and(eq(jobCards.id, jobCardId), eq(jobCards.tenantId, tenantId)))
      .returning();
    return jobCard;
  }

  // CSV Export/Import Methods
  async exportTableToCSV(tableName: string, tenantId?: string | null): Promise<string> {
    let data: any[] = [];
    let headers: string[] = [];

    switch (tableName) {
      case 'customers':
        if (tenantId) {
          data = await this.getCustomersByTenant(tenantId);
        } else {
          data = await db.select().from(customers);
        }
        headers = ['id', 'tenantId', 'name', 'contactPerson', 'phone', 'email', 'address', 'createdAt', 'updatedAt'];
        break;

      case 'vehicles':
        if (tenantId) {
          data = await db.select().from(vehicles).where(eq(vehicles.tenantId, tenantId));
        } else {
          data = await db.select().from(vehicles);
        }
        headers = ['id', 'tenantId', 'customerId', 'chassisNumber', 'model', 'brand', 'year', 'registrationNumber', 'createdAt', 'updatedAt'];
        break;

      case 'service_requests':
        if (tenantId) {
          data = await this.getServiceRequestsByTenant(tenantId);
        } else {
          data = await db.select().from(serviceRequests);
        }
        headers = ['id', 'tenantId', 'customerId', 'vehicleId', 'description', 'priority', 'status', 'technicianId', 'scheduledDate', 'completedDate', 'createdAt', 'updatedAt'];
        break;

      case 'inventory':
        if (tenantId) {
          data = await this.getInventoryByTenant(tenantId);
        } else {
          data = await db.select().from(inventory);
        }
        headers = ['id', 'tenantId', 'partNumber', 'name', 'description', 'quantity', 'minStockLevel', 'unitPrice', 'supplier', 'location', 'createdAt', 'updatedAt'];
        break;

      case 'users':
        if (tenantId) {
          data = await this.getUsersByTenant(tenantId);
        } else {
          data = await db.select().from(users);
        }
        // Exclude password from export
        data = data.map(({ password, ...user }) => user);
        headers = ['id', 'tenantId', 'username', 'email', 'fullName', 'role', 'isActive', 'createdAt', 'updatedAt'];
        break;

      case 'technician_logs':
        if (tenantId) {
          data = await db.select().from(technicianLogs).where(eq(technicianLogs.tenantId, tenantId));
        } else {
          data = await db.select().from(technicianLogs);
        }
        headers = ['id', 'tenantId', 'serviceRequestId', 'technicianId', 'description', 'timeSpent', 'notes', 'createdAt'];
        break;

      case 'employee_evaluations':
        if (tenantId) {
          data = await this.getEmployeeEvaluations(tenantId);
        } else {
          data = await db.select().from(employeeEvaluations);
        }
        headers = ['id', 'tenantId', 'employeeId', 'evaluatedBy', 'evaluationDate', 'period', 'skills', 'performanceScore', 'notes', 'goals', 'comments', 'createdAt', 'updatedAt'];
        break;

      default:
        throw new Error(`Unsupported table: ${tableName}`);
    }

    return this.convertToCSV(data, headers);
  }

  async getCSVTemplate(tableName: string): Promise<string> {
    let headers: string[] = [];
    let sampleData: any = {};

    switch (tableName) {
      case 'customers':
        headers = ['name', 'contactPerson', 'phone', 'email', 'address'];
        sampleData = {
          name: 'Sample Customer Ltd',
          contactPerson: 'John Doe',
          phone: '+1234567890',
          email: 'john@sample.com',
          address: '123 Sample Street, City, State'
        };
        break;

      case 'vehicles':
        headers = ['customerId', 'chassisNumber', 'model', 'brand', 'year', 'registrationNumber'];
        sampleData = {
          customerId: 'customer-id-here',
          chassisNumber: 'CH123456789',
          model: 'Tractor Model X',
          brand: 'BrandName',
          year: '2023',
          registrationNumber: 'REG123'
        };
        break;

      case 'service_requests':
        headers = ['customerId', 'vehicleId', 'description', 'priority', 'status', 'scheduledDate'];
        sampleData = {
          customerId: 'customer-id-here',
          vehicleId: 'vehicle-id-here',
          description: 'Engine maintenance required',
          priority: 'medium',
          status: 'pending',
          scheduledDate: '2025-08-01'
        };
        break;

      case 'inventory':
        headers = ['partNumber', 'name', 'description', 'quantity', 'minStockLevel', 'unitPrice', 'supplier', 'location'];
        sampleData = {
          partNumber: 'P123456',
          name: 'Engine Oil Filter',
          description: 'High-quality oil filter for tractors',
          quantity: '50',
          minStockLevel: '10',
          unitPrice: '25.99',
          supplier: 'Parts Supplier Inc',
          location: 'Warehouse A-1'
        };
        break;

      case 'users':
        headers = ['username', 'email', 'fullName', 'role', 'password', 'isActive'];
        sampleData = {
          username: 'johndoe',
          email: 'john@example.com',
          fullName: 'John Doe',
          role: 'technician',
          password: 'securepassword123',
          isActive: 'true'
        };
        break;

      case 'technician_logs':
        headers = ['serviceRequestId', 'technicianId', 'description', 'timeSpent', 'notes'];
        sampleData = {
          serviceRequestId: 'service-request-id-here',
          technicianId: 'technician-id-here',
          description: 'Completed engine inspection',
          timeSpent: '120',
          notes: 'Engine in good condition, replaced oil filter'
        };
        break;

      case 'employee_evaluations':
        headers = ['employeeId', 'evaluatedBy', 'evaluationDate', 'period', 'performanceScore', 'notes', 'goals', 'comments'];
        sampleData = {
          employeeId: 'employee-id-here',
          evaluatedBy: 'evaluator-id-here',
          evaluationDate: '2025-07-31',
          period: 'monthly',
          performanceScore: '8.5',
          notes: 'Excellent performance',
          goals: 'Continue improving technical skills',
          comments: 'Highly recommended for promotion'
        };
        break;

      default:
        throw new Error(`Unsupported table: ${tableName}`);
    }

    return this.convertToCSV([sampleData], headers);
  }

  async importCSVData(tableName: string, filePath: string, tenantId?: string | null): Promise<{ recordsImported: number; errors: string[] }> {
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const lines = fileContent.split('\n').filter(line => line.trim());
    
    if (lines.length < 2) {
      throw new Error('CSV file must contain headers and at least one data row');
    }

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const errors: string[] = [];
    let recordsImported = 0;

    for (let i = 1; i < lines.length; i++) {
      try {
        const values = this.parseCSVLine(lines[i]);
        const record: any = {};
        
        headers.forEach((header, index) => {
          if (values[index] !== undefined) {
            record[header] = values[index].trim();
          }
        });

        // Add tenant ID if not system admin
        if (tenantId && !record.tenantId) {
          record.tenantId = tenantId;
        }

        await this.importRecord(tableName, record, tenantId);
        recordsImported++;
      } catch (error) {
        errors.push(`Row ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Clean up uploaded file
    try {
      await fs.unlink(filePath);
    } catch (error) {
      console.warn('Failed to clean up uploaded file:', error);
    }

    return { recordsImported, errors };
  }

  private convertToCSV(data: any[], headers: string[]): string {
    const csvHeaders = headers.join(',');
    const csvRows = data.map(row => {
      return headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        
        // Handle dates
        if (value instanceof Date) {
          return value.toISOString();
        }
        
        // Escape quotes and wrap in quotes if contains comma
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        
        return stringValue;
      }).join(',');
    });

    return [csvHeaders, ...csvRows].join('\n');
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current);
    return result;
  }

  private async importRecord(tableName: string, record: any, tenantId?: string | null): Promise<void> {
    const { nanoid } = await import('nanoid');
    
    switch (tableName) {
      case 'customers':
        if (!record.name || !record.contactPerson) {
          throw new Error('Name and contactPerson are required');
        }
        await this.createCustomer({
          tenantId: tenantId || record.tenantId,
          name: record.name,
          contactPerson: record.contactPerson,
          phone: record.phone || null,
          email: record.email || null,
          address: record.address || null,
          village: record.village || null,
          alternatePhone: record.alternatePhone || null
        });
        break;

      case 'vehicles':
        if (!record.customerId || !record.chassisNumber) {
          throw new Error('CustomerId and chassisNumber are required');
        }
        await this.createVehicle({
          tenantId: tenantId || record.tenantId,
          customerId: record.customerId,
          chassisNumber: record.chassisNumber,
          engineNumber: record.engineNumber || null,
          model: record.model || null,
          hp: record.hp || null,
          batteryNumber: record.batteryNumber || null,
          serialNumber: record.serialNumber || null,
          warrantyStartDate: record.warrantyStartDate ? new Date(record.warrantyStartDate) : null,
          warrantyEndDate: record.warrantyEndDate ? new Date(record.warrantyEndDate) : null,
          lastServiceDate: record.lastServiceDate ? new Date(record.lastServiceDate) : null
        });
        break;

      case 'users':
        if (!record.username || !record.email || !record.password) {
          throw new Error('Username, email, and password are required');
        }
        const bcrypt = await import('bcrypt');
        const hashedPassword = await bcrypt.hash(record.password, 10);
        
        await this.createUser({
          username: record.username,
          email: record.email,
          password: hashedPassword,
          role: record.role || 'operator',
          fullName: record.fullName || record.username,
          isActive: record.isActive === 'false' ? false : true,
          tenantId: tenantId || record.tenantId,
          phone: record.phone || null
        });
        break;

      case 'inventory':
        if (!record.partNumber || !record.name) {
          throw new Error('PartNumber and name are required');
        }
        await this.createInventoryItem({
          tenantId: tenantId || record.tenantId,
          partNumber: record.partNumber,
          partName: record.name,
          category: record.category || 'general',
          currentStock: parseInt(record.quantity) || 0,
          minStock: parseInt(record.minStockLevel) || 0,
          supplier: record.supplier || null
        });
        break;

      default:
        throw new Error(`Import not supported for table: ${tableName}`);
    }
  }
  // Warehouse Operations
  async createWarehouseOperation(data: any, issuedByUserId: string): Promise<any> {
    const { nanoid } = await import('nanoid');
    
    const [operation] = await db
      .insert(warehouseOperations)
      .values({
        id: nanoid(),
        tenantId: data.tenantId,
        servicePartsUsageId: data.servicePartsUsageId,
        operationType: data.operationType,
        recipientName: data.recipientName,
        recipientPhone: data.recipientPhone || null,
        photoPath: data.photoPath || null,
        verificationNotes: data.verificationNotes || null,
        issuedBy: issuedByUserId,
        createdAt: new Date()
      })
      .returning();
    
    // Update the parts usage status when warehouse issues parts
    if (operation && data.servicePartsUsageId) {
      await db
        .update(servicePartsUsage)
        .set({ 
          status: "issued_from_warehouse" as any,
          warehouseIssuedAt: new Date()
        })
        .where(eq(servicePartsUsage.id, data.servicePartsUsageId));
        
      // Get the service request ID from parts usage and update service request status to "Parts Issued"
      const partsUsage = await db
        .select({ serviceRequestId: servicePartsUsage.serviceRequestId })
        .from(servicePartsUsage)
        .where(eq(servicePartsUsage.id, data.servicePartsUsageId))
        .limit(1);
        
      if (partsUsage.length > 0) {
        await db
          .update(serviceRequests)
          .set({ status: "in_progress" as any })
          .where(eq(serviceRequests.id, partsUsage[0].serviceRequestId));
        
        console.log(`✅ Parts issued from warehouse - Service request status updated to "Parts Issued"`);
      }
    }
    
    return operation;
  }

  // Parts Replacement Tracking
  async getPartsReplacementTracking(tenantId: string): Promise<any[]> {
    const confirmedByUser = alias(users, 'confirmedByUser');
    
    return await db
      .select({
        id: servicePartsUsage.id,
        partNumber: servicePartsUsage.partNumber,
        partName: servicePartsUsage.partName,
        quantity: servicePartsUsage.quantity,
        status: servicePartsUsage.status,
        serviceRequestId: servicePartsUsage.serviceRequestId,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: customers.name,
        chassisNumber: sql`COALESCE(${vehicles.chassisNumber}, ${serviceRequests.chassisNumber})`.as('chassisNumber'),
        usedBy: servicePartsUsage.usedBy,
        usedByName: users.fullName,
        manufacturerApprovedAt: servicePartsUsage.manufacturerApprovedAt,
        warehouseIssuedAt: servicePartsUsage.warehouseIssuedAt,
        collectedAt: servicePartsUsage.collectedAt,
        collectedBy: servicePartsUsage.collectedBy,
        notes: servicePartsUsage.notes,
        rejectionReason: servicePartsUsage.rejectionReason, // Add rejection reason field
        createdAt: servicePartsUsage.createdAt,
        // Installation confirmation fields
        installationConfirmed: partsUsageConfirmation.id,
        installationDate: partsUsageConfirmation.installationDate,
        installationNotes: partsUsageConfirmation.installationNotes,
        installationPhotoPath: partsUsageConfirmation.installationPhotoPath,
        confirmedBy: partsUsageConfirmation.confirmedBy,
        confirmedByName: confirmedByUser.fullName
      })
      .from(servicePartsUsage)
      .leftJoin(serviceRequests, eq(servicePartsUsage.serviceRequestId, serviceRequests.id))
      .leftJoin(customers, eq(serviceRequests.customerId, customers.id))
      .leftJoin(vehicles, eq(serviceRequests.vehicleId, vehicles.id))
      .leftJoin(users, eq(servicePartsUsage.usedBy, users.id))
      .leftJoin(partsUsageConfirmation, eq(servicePartsUsage.id, partsUsageConfirmation.servicePartsUsageId))
      .leftJoin(confirmedByUser, eq(partsUsageConfirmation.confirmedBy, confirmedByUser.id))
      .where(eq(servicePartsUsage.tenantId, tenantId))
      .orderBy(sql`${servicePartsUsage.createdAt} DESC`);
  }

  // Warehouse Operations
  async getApprovedPartsForWarehouse(tenantId: string): Promise<any[]> {
    return await db
      .select({
        id: servicePartsUsage.id,
        partNumber: servicePartsUsage.partNumber,
        partName: servicePartsUsage.partName,
        quantity: servicePartsUsage.quantity,
        status: servicePartsUsage.status,
        serviceRequestId: servicePartsUsage.serviceRequestId,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: customers.name,
        customerPhone: customers.phone,
        chassisNumber: vehicles.chassisNumber,
        usedByName: users.fullName,
        manufacturerApprovedAt: servicePartsUsage.manufacturerApprovedAt,
        notes: servicePartsUsage.notes,
        createdAt: servicePartsUsage.createdAt
      })
      .from(servicePartsUsage)
      .leftJoin(serviceRequests, eq(servicePartsUsage.serviceRequestId, serviceRequests.id))
      .leftJoin(customers, eq(serviceRequests.customerId, customers.id))
      .leftJoin(vehicles, eq(serviceRequests.vehicleId, vehicles.id))
      .leftJoin(users, eq(servicePartsUsage.usedBy, users.id))
      .where(and(
        eq(servicePartsUsage.tenantId, tenantId),
        eq(servicePartsUsage.status, "approved_by_manufacturer" as any)
      ))
      .orderBy(sql`${servicePartsUsage.manufacturerApprovedAt} DESC`);
  }

  async getWarehouseOperationsByTenant(tenantId: string): Promise<any[]> {
    return await db
      .select({
        id: warehouseOperations.id,
        servicePartsUsageId: warehouseOperations.servicePartsUsageId,
        operationType: warehouseOperations.operationType,
        recipientName: warehouseOperations.recipientName,
        recipientPhone: warehouseOperations.recipientPhone,
        photoPath: warehouseOperations.photoPath,
        verificationNotes: warehouseOperations.verificationNotes,
        issuedBy: warehouseOperations.issuedBy,
        issuedByName: users.fullName,
        partNumber: servicePartsUsage.partNumber,
        partName: servicePartsUsage.partName,
        quantity: servicePartsUsage.quantity,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: customers.name,
        createdAt: warehouseOperations.createdAt
      })
      .from(warehouseOperations)
      .leftJoin(servicePartsUsage, eq(warehouseOperations.servicePartsUsageId, servicePartsUsage.id))
      .leftJoin(serviceRequests, eq(servicePartsUsage.serviceRequestId, serviceRequests.id))
      .leftJoin(customers, eq(serviceRequests.customerId, customers.id))
      .leftJoin(users, eq(warehouseOperations.issuedBy, users.id))
      .where(eq(warehouseOperations.tenantId, tenantId))
      .orderBy(sql`${warehouseOperations.createdAt} DESC`);
  }

  async getWarehouseOperationByServicePartsUsageId(servicePartsUsageId: string, tenantId: string): Promise<any> {
    const [operation] = await db
      .select()
      .from(warehouseOperations)
      .where(and(
        eq(warehouseOperations.servicePartsUsageId, servicePartsUsageId),
        eq(warehouseOperations.tenantId, tenantId),
        eq(warehouseOperations.operationType, "issue_to_customer" as any)
      ))
      .limit(1);
    
    return operation;
  }

  // Acknowledge part collection by supervisor
  async acknowledgePartCollection(servicePartsUsageId: string, collectedBy: string, tenantId: string): Promise<any> {
    // Determine the correct status based on who collected it
    const status = collectedBy === "customer" ? "collected_by_customer" : "collected_by_adwita";
    
    const [updatedPart] = await db
      .update(servicePartsUsage)
      .set({
        status: status as any,
        collectedAt: new Date(),
        collectedBy: collectedBy
      })
      .where(and(
        eq(servicePartsUsage.id, servicePartsUsageId),
        eq(servicePartsUsage.tenantId, tenantId)
      ))
      .returning();

    return updatedPart;
  }

  // Get warehouse operation details for a specific part
  async getWarehouseOperationByPartsUsageId(servicePartsUsageId: string, tenantId: string): Promise<any> {
    const [operation] = await db
      .select({
        id: warehouseOperations.id,
        servicePartsUsageId: warehouseOperations.servicePartsUsageId,
        operationType: warehouseOperations.operationType,
        recipientName: warehouseOperations.recipientName,
        recipientPhone: warehouseOperations.recipientPhone,
        photoPath: warehouseOperations.photoPath,
        verificationNotes: warehouseOperations.verificationNotes,
        issuedBy: warehouseOperations.issuedBy,
        issuedByName: users.fullName,
        createdAt: warehouseOperations.createdAt
      })
      .from(warehouseOperations)
      .leftJoin(users, eq(warehouseOperations.issuedBy, users.id))
      .where(and(
        eq(warehouseOperations.servicePartsUsageId, servicePartsUsageId),
        eq(warehouseOperations.tenantId, tenantId)
      ))
      .limit(1);

    return operation;
  }

  // Service Parts Usage - Individual Approval Methods
  async approveServicePart(partId: string, approvedBy: string, tenantId: string): Promise<any> {
    const [updatedPart] = await db
      .update(servicePartsUsage)
      .set({
        status: 'approved_by_manufacturer',
        manufacturerApprovedAt: new Date(),
        manufacturerApprovedBy: approvedBy,
        rejectionReason: null, // Clear any previous rejection reason
        updatedAt: new Date()
      })
      .where(and(eq(servicePartsUsage.id, partId), eq(servicePartsUsage.tenantId, tenantId)))
      .returning();
    
    // Update service request status if needed
    if (updatedPart && updatedPart.serviceRequestId) {
      await this.updateServiceRequestStatusFromParts(updatedPart.serviceRequestId, tenantId);
    }
    
    return updatedPart;
  }

  async rejectServicePart(partId: string, rejectionReason: string, approvedBy: string, tenantId: string): Promise<any> {
    const [updatedPart] = await db
      .update(servicePartsUsage)
      .set({
        status: 'rejected_by_manufacturer',
        manufacturerApprovedAt: new Date(),
        manufacturerApprovedBy: approvedBy,
        rejectionReason: rejectionReason,
        updatedAt: new Date()
      })
      .where(and(eq(servicePartsUsage.id, partId), eq(servicePartsUsage.tenantId, tenantId)))
      .returning();
      
    // Update service request status if needed
    if (updatedPart && updatedPart.serviceRequestId) {
      await this.updateServiceRequestStatusFromParts(updatedPart.serviceRequestId, tenantId);
    }
    
    return updatedPart;
  }

  // Helper method to update service request status based on parts status
  async updateServiceRequestStatusFromParts(serviceRequestId: string, tenantId: string): Promise<void> {
    // Get all parts for this service request
    const allParts = await db
      .select()
      .from(servicePartsUsage)
      .where(and(
        eq(servicePartsUsage.serviceRequestId, serviceRequestId),
        eq(servicePartsUsage.tenantId, tenantId)
      ));

    if (allParts.length === 0) return;

    // Check if all parts have been processed by manufacturer
    const processedParts = allParts.filter(part => 
      part.status === 'approved_by_manufacturer' || part.status === 'rejected_by_manufacturer'
    );
    
    const approvedParts = allParts.filter(part => part.status === 'approved_by_manufacturer');

    // If all parts have been processed by manufacturer
    if (processedParts.length === allParts.length) {
      let newStatus = 'approved' as any;
      
      // If there are approved parts, set to awaiting parts
      if (approvedParts.length > 0) {
        newStatus = 'awaiting_parts' as any;
        // Note: Keep approved parts as 'approved_by_manufacturer' status until warehouse processes them
      }

      // Update service request status
      await db
        .update(serviceRequests)
        .set({ status: newStatus })
        .where(and(
          eq(serviceRequests.id, serviceRequestId),
          eq(serviceRequests.tenantId, tenantId)
        ));

      console.log(`✅ Service request ${serviceRequestId} status updated to ${newStatus} - ${processedParts.length} parts processed (${approvedParts.length} approved)`);
    }
  }

  // Parts Usage Confirmation Methods
  async createPartsUsageConfirmation(data: any): Promise<any> {
    const [confirmation] = await db.insert(partsUsageConfirmation).values(data).returning();
    return confirmation;
  }

  async getPartsUsageConfirmationsByTenant(tenantId: string): Promise<any[]> {
    return await db
      .select({
        id: partsUsageConfirmation.id,
        servicePartsUsageId: partsUsageConfirmation.servicePartsUsageId,
        warehouseOperationId: partsUsageConfirmation.warehouseOperationId,
        confirmedBy: partsUsageConfirmation.confirmedBy,
        confirmedByName: users.fullName,
        installationPhotoPath: partsUsageConfirmation.installationPhotoPath,
        chassisNumber: partsUsageConfirmation.chassisNumber,
        installationNotes: partsUsageConfirmation.installationNotes,
        installationDate: partsUsageConfirmation.installationDate,
        createdAt: partsUsageConfirmation.createdAt,
        partNumber: servicePartsUsage.partNumber,
        partName: servicePartsUsage.partName,
        quantity: servicePartsUsage.quantity,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: customers.name
      })
      .from(partsUsageConfirmation)
      .leftJoin(users, eq(partsUsageConfirmation.confirmedBy, users.id))
      .leftJoin(servicePartsUsage, eq(partsUsageConfirmation.servicePartsUsageId, servicePartsUsage.id))
      .leftJoin(serviceRequests, eq(servicePartsUsage.serviceRequestId, serviceRequests.id))
      .leftJoin(customers, eq(serviceRequests.customerId, customers.id))
      .where(eq(partsUsageConfirmation.tenantId, tenantId))
      .orderBy(sql`${partsUsageConfirmation.createdAt} DESC`);
  }

  async getPartsAvailableForConfirmation(tenantId: string): Promise<any[]> {
    return await db
      .select({
        id: warehouseOperations.id,
        servicePartsUsageId: warehouseOperations.servicePartsUsageId,
        operationType: warehouseOperations.operationType,
        recipientName: warehouseOperations.recipientName,
        partNumber: servicePartsUsage.partNumber,
        partName: servicePartsUsage.partName,
        quantity: servicePartsUsage.quantity,
        ticketNumber: serviceRequests.ticketNumber,
        customerName: customers.name,
        chassisNumber: vehicles.chassisNumber,
        createdAt: warehouseOperations.createdAt
      })
      .from(warehouseOperations)
      .leftJoin(servicePartsUsage, eq(warehouseOperations.servicePartsUsageId, servicePartsUsage.id))
      .leftJoin(serviceRequests, eq(servicePartsUsage.serviceRequestId, serviceRequests.id))
      .leftJoin(customers, eq(serviceRequests.customerId, customers.id))
      .leftJoin(vehicles, eq(serviceRequests.vehicleId, vehicles.id))
      .where(and(
        eq(warehouseOperations.tenantId, tenantId),
        eq(warehouseOperations.operationType, "issue_to_customer"),
        // Only show parts that haven't been confirmed yet
        sql`${warehouseOperations.id} NOT IN (SELECT warehouse_operation_id FROM parts_usage_confirmation WHERE tenant_id = ${tenantId})`
      ))
      .orderBy(sql`${warehouseOperations.createdAt} DESC`);
  }

  // Customer-Vehicle Excel Import/Export Methods
  async exportCustomerVehiclesToExcel(tenantId?: string | null): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Customer Vehicles');

    // Define columns
    worksheet.columns = [
      { header: 'Customer Name', key: 'customerName', width: 20 },
      { header: 'Phone Number', key: 'phoneNumber', width: 15 },
      { header: 'Address', key: 'address', width: 30 },
      { header: 'Vehicle Model', key: 'vehicleModel', width: 20 },
      { header: 'Chassis Number', key: 'chassisNumber', width: 20 },
      { header: 'Purchase Date', key: 'purchaseDate', width: 15 }
    ];

    // Style the header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6F3FF' }
    };

    // Get customer-vehicle data
    let customerVehicleData;
    if (tenantId) {
      customerVehicleData = await db
        .select({
          customerName: customers.name,
          phoneNumber: customers.phone,
          address: customers.address,
          vehicleModel: vehicles.model,
          chassisNumber: vehicles.chassisNumber,
          purchaseDate: vehicles.purchaseDate
        })
        .from(customers)
        .leftJoin(vehicles, eq(customers.id, vehicles.customerId))
        .where(eq(customers.tenantId, tenantId))
        .orderBy(customers.name);
    } else {
      customerVehicleData = await db
        .select({
          customerName: customers.name,
          phoneNumber: customers.phone,
          address: customers.address,
          vehicleModel: vehicles.model,
          chassisNumber: vehicles.chassisNumber,
          purchaseDate: vehicles.purchaseDate
        })
        .from(customers)
        .leftJoin(vehicles, eq(customers.id, vehicles.customerId))
        .orderBy(customers.name);
    }

    // Add data rows
    customerVehicleData.forEach(row => {
      const formattedData = {
        customerName: row.customerName || '',
        phoneNumber: row.phoneNumber || '',
        address: row.address || '',
        vehicleModel: row.vehicleModel || '',
        chassisNumber: row.chassisNumber || '',
        purchaseDate: row.purchaseDate ? new Date(row.purchaseDate).toLocaleDateString('en-GB') : ''
      };
      worksheet.addRow(formattedData);
    });

    // Auto-fit columns
    worksheet.columns.forEach(column => {
      if (column.key) {
        const maxLength = Math.max(
          String(column.header).length,
          ...worksheet.getColumn(column.key).values.slice(1).map(v => String(v).length)
        );
        column.width = Math.min(maxLength + 2, 50);
      }
    });

    // Return as buffer
    return await workbook.xlsx.writeBuffer() as Buffer;
  }

  async getCustomerVehicleTemplate(): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Customer Vehicles Template');

    // Define columns
    worksheet.columns = [
      { header: 'Customer Name', key: 'customerName', width: 20 },
      { header: 'Phone Number', key: 'phoneNumber', width: 15 },
      { header: 'Address', key: 'address', width: 30 },
      { header: 'Vehicle Model', key: 'vehicleModel', width: 20 },
      { header: 'Chassis Number', key: 'chassisNumber', width: 20 },
      { header: 'Purchase Date', key: 'purchaseDate', width: 15 }
    ];

    // Style the header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE6F3FF' }
    };

    // Add sample data
    worksheet.addRow({
      customerName: 'Sample Customer Name',
      phoneNumber: '9876543210',
      address: 'Sample Address, Village, District, State',
      vehicleModel: 'Tractor Model ABC',
      chassisNumber: 'CH123456789',
      purchaseDate: '15/06/2023'
    });

    // Add instructions row
    worksheet.addRow({
      customerName: 'Required: Full customer name',
      phoneNumber: 'Required: 10-digit phone number',
      address: 'Optional: Customer address',
      vehicleModel: 'Optional: Vehicle/equipment model',
      chassisNumber: 'Required: Unique chassis number',
      purchaseDate: 'Optional: Format DD/MM/YYYY'
    });

    // Style the instructions row
    worksheet.getRow(3).font = { italic: true, color: { argb: 'FF666666' } };

    return await workbook.xlsx.writeBuffer() as Buffer;
  }

  async importCustomerVehicleData(fileBuffer: Buffer, tenantId: string): Promise<{ customersCreated: number, vehiclesCreated: number, errors: string[] }> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(fileBuffer);
    
    const worksheet = workbook.getWorksheet(1);
    if (!worksheet) {
      throw new Error('No worksheet found in the uploaded file');
    }

    let customersCreated = 0;
    let vehiclesCreated = 0;
    const errors: string[] = [];
    const processedCustomers = new Map<string, string>(); // phone -> customerId

    // Skip header row and process data rows
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber++) {
      const row = worksheet.getRow(rowNumber);
      
      // Skip empty rows
      if (row.values.length <= 1) continue;

      try {
        const customerName = String(row.getCell(1).value || '').trim();
        const phoneNumber = String(row.getCell(2).value || '').trim();
        const address = String(row.getCell(3).value || '').trim();
        const vehicleModel = String(row.getCell(4).value || '').trim();
        const chassisNumber = String(row.getCell(5).value || '').trim();
        const purchaseDateStr = String(row.getCell(6).value || '').trim();

        // Validate required fields
        if (!customerName) {
          errors.push(`Row ${rowNumber}: Customer name is required`);
          continue;
        }
        if (!phoneNumber) {
          errors.push(`Row ${rowNumber}: Phone number is required`);
          continue;
        }
        if (!chassisNumber) {
          errors.push(`Row ${rowNumber}: Chassis number is required`);
          continue;
        }

        // Check if chassis number already exists
        const existingVehicle = await this.getVehicleByChassisNumber(chassisNumber, tenantId);
        if (existingVehicle) {
          errors.push(`Row ${rowNumber}: Vehicle with chassis number ${chassisNumber} already exists`);
          continue;
        }

        // Parse purchase date
        let purchaseDate: Date | null = null;
        if (purchaseDateStr) {
          // Handle DD/MM/YYYY format
          const dateParts = purchaseDateStr.split('/');
          if (dateParts.length === 3) {
            const day = parseInt(dateParts[0]);
            const month = parseInt(dateParts[1]) - 1; // Month is 0-indexed
            const year = parseInt(dateParts[2]);
            purchaseDate = new Date(year, month, day);
            
            if (isNaN(purchaseDate.getTime())) {
              errors.push(`Row ${rowNumber}: Invalid purchase date format. Use DD/MM/YYYY`);
              purchaseDate = null;
            }
          } else {
            errors.push(`Row ${rowNumber}: Invalid purchase date format. Use DD/MM/YYYY`);
          }
        }

        // Create or get customer
        let customerId = processedCustomers.get(phoneNumber);
        if (!customerId) {
          // Check if customer already exists by phone number
          const existingCustomer = await db
            .select()
            .from(customers)
            .where(and(eq(customers.phone, phoneNumber), eq(customers.tenantId, tenantId)))
            .limit(1);

          if (existingCustomer.length > 0) {
            customerId = existingCustomer[0].id;
            processedCustomers.set(phoneNumber, customerId);
          } else {
            // Create new customer
            const [newCustomer] = await db
              .insert(customers)
              .values({
                tenantId,
                name: customerName,
                phone: phoneNumber,
                address: address || null
              })
              .returning();
            
            customerId = newCustomer.id;
            processedCustomers.set(phoneNumber, customerId);
            customersCreated++;
          }
        }

        // Create vehicle
        await db
          .insert(vehicles)
          .values({
            tenantId,
            customerId,
            chassisNumber,
            model: vehicleModel || null,
            purchaseDate: purchaseDate
          });
        
        vehiclesCreated++;

      } catch (error) {
        errors.push(`Row ${rowNumber}: ${error.message}`);
      }
    }

    return { customersCreated, vehiclesCreated, errors };
  }
}

export const storage = new DatabaseStorage();