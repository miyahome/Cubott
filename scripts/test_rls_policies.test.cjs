const { db, sql } = require('../server/db.ts');
const {
  tenants, users, customerVehicles, serviceRequests,
  inventory, servicePartsUsage, jobCards, warehouseOperations,
  partsUsageConfirmation, employeeEvaluations
} = require('../shared/schema.ts');
const { eq, and, ne } = require('drizzle-orm');
const { v4: uuidv4 } = require('uuid');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

// Test data setup
async function setupTestData() {
  // Generate unique domains using timestamps
  const timestamp = Date.now();
  const tenant1 = await db.insert(tenants).values({
    name: `Test Tenant 1 ${timestamp}`,
    domain: `test1-${timestamp}.example.com`,
    isActive: true
  }).returning();

  const tenant2 = await db.insert(tenants).values({
    name: `Test Tenant 2 ${timestamp}`,
    domain: `test2-${timestamp}.example.com`,
    isActive: true
  }).returning();

  // Create test users
  const admin1 = await db.insert(users).values({
    tenantId: tenant1[0].id,
    username: 'admin1',
    email: 'admin1@test.com',
    password: 'password',
    role: 'admin',
    fullName: 'Admin One',
    isActive: true
  }).returning();

  const dealer1 = await db.insert(users).values({
    tenantId: tenant1[0].id,
    username: 'dealer1',
    email: 'dealer1@test.com',
    password: 'password',
    role: 'admin',
    fullName: 'Dealer One',
    isActive: true
  }).returning();

  const tech1 = await db.insert(users).values({
    tenantId: tenant1[0].id,
    username: 'tech1',
    email: 'tech1@test.com',
    password: 'password',
    role: 'technician',
    fullName: 'Tech One',
    isActive: true
  }).returning();

  const admin2 = await db.insert(users).values({
    tenantId: tenant2[0].id,
    username: 'admin2',
    email: 'admin2@test.com',
    password: 'password',
    role: 'admin',
    fullName: 'Admin Two',
    isActive: true
  }).returning();

  // Create system admin (no tenant)
  const sysadmin = await db.insert(users).values({
    username: 'sysadmin',
    email: 'sysadmin@test.com',
    password: 'password',
    role: 'system_admin',
    fullName: 'System Admin',
    isActive: true
  }).returning();

  // Generate unique identifiers for chassis numbers
  const uuid1 = uuidv4();
  const uuid2 = uuidv4();
  
  // Create customer vehicles
  const vehicle1 = await db.insert(customerVehicles).values({
    tenantId: tenant1[0].id,
    name: 'Customer One',
    phone: '1111111111',
    chassisNumber: `CHASSIS-${uuid1}`,
    model: 'Model X'
  }).returning();

  const vehicle2 = await db.insert(customerVehicles).values({
    tenantId: tenant2[0].id,
    name: 'Customer Two',
    phone: '2222222222',
    chassisNumber: `CHASSIS-${uuid2}`,
    model: 'Model Y'
  }).returning();

  // Create service requests with required fields
  const sr1 = await db.insert(serviceRequests).values({
    tenantId: tenant1[0].id,
    ticketNumber: `SR-${uuid1.slice(0,8)}`,
    customerName: 'Customer One',
    chassisNumber: `CHASSIS-${uuid1}`,
    customerVehicleId: vehicle1[0].id,
    type: 'breakdown',
    status: 'pending',
    description: 'Engine noise complaint',
    currentLocation: 'Test Location'
  }).returning();

  const sr2 = await db.insert(serviceRequests).values({
    tenantId: tenant2[0].id,
    ticketNumber: `SR-${uuid2.slice(0,8)}`,
    customerName: 'Customer Two',
    chassisNumber: `CHASSIS-${uuid2}`,
    customerVehicleId: vehicle2[0].id,
    type: 'service',
    status: 'pending',
    description: 'Routine maintenance',
    currentLocation: 'Test Location'
  }).returning();

  // Create parts with unique part numbers
  const part1 = await db.insert(inventory).values({
    tenantId: tenant1[0].id,
    partNumber: `PART-001-${uuid1.slice(0,8)}`,
    partName: 'Air Filter',
    category: 'Filters',
    currentStock: 10
  }).returning();

  const part2 = await db.insert(inventory).values({
    tenantId: tenant2[0].id,
    partNumber: `PART-002-${uuid2.slice(0,8)}`,
    partName: 'Oil Filter',
    category: 'Filters',
    currentStock: 5
  }).returning();

  // Create job cards with required createdBy field
  const job1 = await db.insert(jobCards).values({
    tenantId: tenant1[0].id,
    serviceRequestId: sr1[0].id,
    jobCardNumber: `JC-001-${uuid1.slice(0,8)}`,
    issuesReported: 'Engine noise',
    status: 'created',
    createdBy: admin1[0].id
  }).returning();

  const job2 = await db.insert(jobCards).values({
    tenantId: tenant2[0].id,
    serviceRequestId: sr2[0].id,
    jobCardNumber: `JC-002-${uuid2.slice(0,8)}`,
    issuesReported: 'Oil leak',
    status: 'created',
    createdBy: admin2[0].id
  }).returning();

  // Create parts usage
  const usage1 = await db.insert(servicePartsUsage).values({
    tenantId: tenant1[0].id,
    serviceRequestId: sr1[0].id,
    jobCardId: job1[0].id,
    partNumber: `PART-001-${uuid1.slice(0,8)}`,
    partName: 'Air Filter',
    quantity: 1,
    usedBy: tech1[0].id
  }).returning();

  const usage2 = await db.insert(servicePartsUsage).values({
    tenantId: tenant2[0].id,
    serviceRequestId: sr2[0].id,
    jobCardId: job2[0].id,
    partNumber: `PART-002-${uuid2.slice(0,8)}`,
    partName: 'Oil Filter',
    quantity: 1,
    usedBy: admin2[0].id
  }).returning();

  return {
    tenant1: tenant1[0],
    tenant2: tenant2[0],
    admin1: admin1[0],
    dealer1: dealer1[0],
    tech1: tech1[0],
    admin2: admin2[0],
    sysadmin: sysadmin[0],
    vehicle1: vehicle1[0],
    vehicle2: vehicle2[0],
    sr1: sr1[0],
    sr2: sr2[0],
    part1: part1[0],
    part2: part2[0],
    job1: job1[0],
    job2: job2[0],
    usage1: usage1[0],
    usage2: usage2[0]
  };
}

// Clean up test data with null checks
async function teardownTestData(testData) {
  if (testData.usage1) await db.delete(servicePartsUsage).where(eq(servicePartsUsage.id, testData.usage1.id));
  if (testData.usage2) await db.delete(servicePartsUsage).where(eq(servicePartsUsage.id, testData.usage2.id));
  if (testData.job1) await db.delete(jobCards).where(eq(jobCards.id, testData.job1.id));
  if (testData.job2) await db.delete(jobCards).where(eq(jobCards.id, testData.job2.id));
  if (testData.part1) await db.delete(inventory).where(eq(inventory.id, testData.part1.id));
  if (testData.part2) await db.delete(inventory).where(eq(inventory.id, testData.part2.id));
  if (testData.sr1) await db.delete(serviceRequests).where(eq(serviceRequests.id, testData.sr1.id));
  if (testData.sr2) await db.delete(serviceRequests).where(eq(serviceRequests.id, testData.sr2.id));
  if (testData.vehicle1) await db.delete(customerVehicles).where(eq(customerVehicles.id, testData.vehicle1.id));
  if (testData.vehicle2) await db.delete(customerVehicles).where(eq(customerVehicles.id, testData.vehicle2.id));
  if (testData.admin1) await db.delete(users).where(eq(users.id, testData.admin1.id));
  if (testData.dealer1) await db.delete(users).where(eq(users.id, testData.dealer1.id));
  if (testData.tech1) await db.delete(users).where(eq(users.id, testData.tech1.id));
  if (testData.admin2) await db.delete(users).where(eq(users.id, testData.admin2.id));
  if (testData.sysadmin) await db.delete(users).where(eq(users.id, testData.sysadmin.id));
  if (testData.tenant1) await db.delete(tenants).where(eq(tenants.id, testData.tenant1.id));
  if (testData.tenant2) await db.delete(tenants).where(eq(tenants.id, testData.tenant2.id));
}

// Set tenant context for RLS
async function setTenantContext(tenantId) {
  await db.run(sql`SELECT set_config('app.tenant_id', ${tenantId}, true)`);
}

// Clear tenant context
async function clearTenantContext() {
  await db.run(sql`SET app.tenant_id TO NULL`);
}

// Test suite for RLS policies
describe('Row-Level Security (RLS) Policies', () => {
  let testData;

  beforeAll(async () => {
    testData = await setupTestData();
  });

  afterAll(async () => {
    await teardownTestData(testData);
  });

  describe('CRUD operations isolation', () => {
    test('Admin should only access their tenant data', async () => {
      await setTenantContext(testData.tenant1.id);
      
      // SELECT - should see only tenant1 data
      const users = await db.select().from(users);
      expect(users.length).toBe(3); // admin1, dealer1, tech1
      expect(users.some(u => u.id === testData.admin2.id)).toBe(false);
      
      // INSERT - should succeed with tenant1 context
      const newUser = await db.insert(users).values({
        tenantId: testData.tenant1.id,
        username: 'newuser',
        email: 'new@test.com',
        password: 'password',
        role: 'technician',
        fullName: 'New User'
      }).returning();
      expect(newUser[0].tenantId).toBe(testData.tenant1.id);
      
      // UPDATE - should only update tenant1 data
      const updated = await db.update(users)
        .set({ isActive: false })
        .where(eq(users.id, testData.admin1.id))
        .returning();
      expect(updated.length).toBe(1);
      
      // DELETE - should only delete tenant1 data
      const deleted = await db.delete(users)
        .where(eq(users.id, newUser[0].id))
        .returning();
      expect(deleted.length).toBe(1);
    });

    test('Technician should only access their tenant data', async () => {
      await setTenantContext(testData.tenant1.id);
      
      // SELECT - should see only tenant1 data
      const vehicles = await db.select().from(customerVehicles);
      expect(vehicles.length).toBe(1);
      expect(vehicles[0].id).toBe(testData.vehicle1.id);
      
      // Attempt to access tenant2 data should fail
      await expect(
        db.select().from(customerVehicles).where(eq(customerVehicles.id, testData.vehicle2.id))
      ).resolves.toHaveLength(0);
    });

    test('Cross-tenant access should be blocked', async () => {
      await setTenantContext(testData.tenant1.id);
      
      // Attempt to access tenant2 data
      const tenant2Users = await db.select().from(users)
        .where(eq(users.tenantId, testData.tenant2.id));
      expect(tenant2Users.length).toBe(0);
      
      // Attempt to update tenant2 data
      await expect(
        db.update(serviceRequests)
          .set({ status: 'completed' })
          .where(eq(serviceRequests.id, testData.sr2.id))
      ).resolves.toHaveLength(0);
    });

    test('System admin should bypass RLS', async () => {
      await clearTenantContext();
      
      // SELECT - should see all tenants
      const tenants = await db.select().from(tenants);
      expect(tenants.length).toBe(2);
      
      // UPDATE - should update any tenant's data
      const updated = await db.update(tenants)
        .set({ isActive: false })
        .where(eq(tenants.id, testData.tenant1.id))
        .returning();
      expect(updated.length).toBe(1);
      
      // Revert change
      await db.update(tenants)
        .set({ isActive: true })
        .where(eq(tenants.id, testData.tenant1.id));
    });
  });

  describe('Edge cases', () => {
    test('Tenant ID injection attempts', async () => {
      await setTenantContext(testData.tenant1.id);
      
      // Attempt to create data with different tenant ID
      const maliciousUser = {
        tenantId: testData.tenant2.id, // Attempt to inject tenant2 ID
        username: 'hacker',
        email: 'hack@test.com',
        password: 'password',
        role: 'admin',
        fullName: 'Malicious User'
      };
      
      // Should ignore injected tenant ID and use context
      const created = await db.insert(users).values(maliciousUser).returning();
      expect(created[0].tenantId).toBe(testData.tenant1.id);
    });

    test('Privilege escalation attempts', async () => {
      await setTenantContext(testData.tenant1.id);
      
      // Technician trying to create admin user
      await expect(
        db.insert(users).values({
          username: 'techadmin',
          email: 'techadmin@test.com',
          password: 'password',
          role: 'admin', // Higher privilege
          fullName: 'Tech Admin'
        })
      ).rejects.toThrow(); // Should fail due to RLS modify policy
    });

    test('Data leakage prevention', async () => {
      await setTenantContext(testData.tenant1.id);
      
      // Attempt to query without tenant context
      await clearTenantContext();
      const usersWithoutContext = await db.select().from(users);
      expect(usersWithoutContext.length).toBe(0);
    });
  });
});

// Run tests using child process to avoid VM modules issue
const runTests = () => {
  return new Promise((resolve, reject) => {
    const command = 'npx jest scripts/test_rls_policies.test.js --config=jest.config.mjs';
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error running tests: ${error.message}`);
        reject(error);
        return;
      }
      
      if (stderr) {
        console.error(`Test stderr: ${stderr}`);
        reject(new Error(stderr));
        return;
      }
      
      console.log(stdout);
      resolve(stdout);
    });
  });
};

// Execute tests and document results
runTests().then(output => {
  const resultContent = `
# RLS Test Results
## Run Date: ${new Date().toISOString()}
## Test Output:
\`\`\`
${output}
\`\`\`
  `;
  
  fs.writeFileSync(path.join(process.cwd(), 'docs/rls-test-results.md'), resultContent);
  console.log('RLS tests completed. Results saved to docs/rls-test-results.md');
}).catch(error => {
  console.error('Failed to run tests:', error);
  process.exit(1);
});