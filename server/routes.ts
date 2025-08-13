import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertTenantSchema, insertCustomerSchema, insertVehicleSchema, insertServiceRequestSchema, insertInventorySchema, insertMediaSchema, insertTechnicianLogSchema } from "@shared/schema";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import { nanoid } from "nanoid";
import path from "path";
import { promises as fs } from "fs";
import { existsSync, createReadStream } from "fs";
import sharp from "sharp";
import { webhookLimiter, processChatMessage, getTestResponses, clearTestResponses, clearChatSession, type WhatsAppWebhookPayload } from "./whatsappWebhook";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Configure multer for image/video uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow images and videos
    if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  }
});

// Configure multer for CSV uploads (for data import)
const csvUpload = multer({ 
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 5 * 1024 * 1024 // 5MB limit for CSV files
  },
  fileFilter: (req, file, cb) => {
    // Allow CSV files and plain text
    if (file.mimetype === 'text/csv' || 
        file.mimetype === 'application/csv' ||
        file.mimetype === 'text/plain' ||
        file.originalname.toLowerCase().endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  }
});

// Image compression utility
async function compressAndSaveImage(buffer: Buffer, originalName: string, fieldName: string, quality: number = 80): Promise<{ filename: string, filePath: string, size: number }> {
  const ext = path.extname(originalName).toLowerCase();
  const baseName = path.basename(originalName, ext);
  const timestamp = Date.now();
  const randomId = Math.round(Math.random() * 1E9);
  
  // Ensure uploads directory exists - handle both local and Replit environments
  const uploadDir = process.env.NODE_ENV === 'development' 
    ? path.join(process.cwd(), 'uploads')
    : path.join(process.cwd(), 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  
  try {
    let processedBuffer: Buffer;
    let outputFilename: string;
    let outputMimeType: string;
    
    if (ext === '.png') {
      // For PNG, convert to JPEG for better compression
      processedBuffer = await sharp(buffer)
        .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true }) // Max 1920px on longest side
        .jpeg({ quality, progressive: true })
        .toBuffer();
      outputFilename = `${fieldName}-${timestamp}-${randomId}.jpg`;
      outputMimeType = 'image/jpeg';
    } else if (['.jpg', '.jpeg'].includes(ext)) {
      // For JPEG, compress with quality setting
      processedBuffer = await sharp(buffer)
        .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality, progressive: true })
        .toBuffer();
      outputFilename = `${fieldName}-${timestamp}-${randomId}.jpg`;
      outputMimeType = 'image/jpeg';
    } else if (ext === '.webp') {
      // For WebP, maintain format but compress
      processedBuffer = await sharp(buffer)
        .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality })
        .toBuffer();
      outputFilename = `${fieldName}-${timestamp}-${randomId}.webp`;
      outputMimeType = 'image/webp';
    } else {
      // For other formats, convert to JPEG
      processedBuffer = await sharp(buffer)
        .resize(1920, 1920, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality, progressive: true })
        .toBuffer();
      outputFilename = `${fieldName}-${timestamp}-${randomId}.jpg`;
      outputMimeType = 'image/jpeg';
    }
    
    // Save compressed file
    const filePath = path.join(uploadDir, outputFilename);
    await fs.writeFile(filePath, processedBuffer);
    
    console.log(`Compressed image: ${originalName} (${buffer.length} bytes) -> ${outputFilename} (${processedBuffer.length} bytes)`);
    
    return { 
      filename: outputFilename, 
      filePath,
      size: processedBuffer.length
    };
  } catch (error) {
    console.error('Image compression failed:', error);
    // Fallback: save original file with timestamp
    const fallbackFilename = `${fieldName}-${timestamp}-${randomId}${ext}`;
    const fallbackPath = path.join(uploadDir, fallbackFilename);
    await fs.writeFile(fallbackPath, buffer);
    
    return { 
      filename: fallbackFilename, 
      filePath: fallbackPath,
      size: buffer.length
    };
  }
}

// Middleware to verify JWT and extract tenant info
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    console.log('No authorization token provided in headers:', req.headers);
    return res.status(401).json({ message: 'Access token required' });
  }

  // Handle empty or malformed tokens
  if (token === 'null' || token === 'undefined' || token.length < 10) {
    return res.status(401).json({ message: 'Invalid token format' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    console.error('JWT verification failed:', error);
    console.error('Token that failed verification:', token?.substring(0, 20) + '...');
    return res.status(403).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve static files from uploads directory for local development
  const uploadsPath = path.join(process.cwd(), 'uploads');
  app.use('/uploads', express.static(uploadsPath));
  
  // Ensure uploads directory exists
  await fs.mkdir(uploadsPath, { recursive: true });
  console.log(`📁 Uploads directory configured at: ${uploadsPath}`);
  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, tenantId } = req.body;
      
      // For system admin, tenantId is optional
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
      }

      console.log(`Login attempt for username: ${username}, tenantId: ${tenantId}`);

      // For system admin, search without tenant restriction
      let user;
      if (username.toLowerCase() === 'systemadmin') {
        user = await storage.getUserByUsername(username);
        console.log('System admin user found:', user ? 'YES' : 'NO');
      } else {
        if (!tenantId) {
          return res.status(400).json({ message: "Tenant ID is required for non-system admin users" });
        }
        user = await storage.getUserByUsername(username, tenantId);
        console.log('Regular user found:', user ? 'YES' : 'NO');
      }
      
      if (!user) {
        console.log('User not found in database');
        return res.status(401).json({ message: "Invalid credentials" });
      }

      console.log('Checking password for user:', user.username);
      const isValidPassword = await bcrypt.compare(password, user.password);
      console.log('Password valid:', isValidPassword);
      
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const token = jwt.sign(
        { userId: user.id, tenantId: user.tenantId, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({ 
        token, 
        user: { 
          id: user.id, 
          username: user.username, 
          fullName: user.fullName, 
          role: user.role,
          tenantId: user.tenantId 
        } 
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Tenant routes
  app.get("/api/tenants", async (req, res) => {
    try {
      const tenants = await storage.getAllTenants();
      res.json(tenants);
    } catch (error) {
      console.error('Error fetching tenants:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get all tenants with user counts (admin only)
  app.get("/api/tenants/all", authenticateToken, async (req: any, res) => {
    try {
      // Only allow system admin users to access all tenants
      if (req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. System admin required." });
      }
      
      const tenants = await storage.getAllTenantsWithUserCounts();
      res.json(tenants);
    } catch (error) {
      console.error('Error fetching all tenants:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/tenants/:id", async (req, res) => {
    try {
      const tenant = await storage.getTenant(req.params.id);
      if (!tenant) {
        return res.status(404).json({ message: "Tenant not found" });
      }
      res.json(tenant);
    } catch (error) {
      console.error('Error fetching tenant:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/tenants", authenticateToken, async (req: any, res) => {
    try {
      // Only allow system admin users to create tenants
      if (req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. System admin required." });
      }

      const { name, domain, contactPerson, contactPhone, contactEmail, address, adminUsername, adminPassword } = req.body;
      
      if (!name || !domain || !contactPerson) {
        return res.status(400).json({ message: "Name, domain, and contact person are required" });
      }

      if (!adminUsername || !adminPassword) {
        return res.status(400).json({ message: "Admin username and password are required" });
      }

      // Create the tenant
      const tenant = await storage.createTenant({
        name,
        domain,
        contactPhone,
        contactEmail,
        address,
        isActive: true
      });

      // Create the admin user for the tenant
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      const adminUser = {
        id: nanoid(),
        tenantId: tenant.id,
        username: adminUsername,
        email: `${adminUsername}@${domain}`,
        password: hashedPassword,
        fullName: "Administrator",
        role: "admin" as const,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await storage.createUser(adminUser);

      res.status(201).json({
        ...tenant,
        adminCredentials: {
          username: adminUsername,
          domain: domain
        }
      });
    } catch (error) {
      console.error('Error creating tenant:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // System admin update tenant
  app.put("/api/tenants/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user?.role !== 'system_admin') {
        return res.status(403).json({ message: "System admin access required" });
      }

      const tenantId = req.params.id;
      const { name, domain, contactPerson, contactPhone, contactEmail, address } = req.body;
      
      if (!name || !domain || !contactPerson) {
        return res.status(400).json({ message: "Name, domain, and contact person are required" });
      }

      const updatedTenant = await storage.updateTenant(tenantId, {
        name,
        domain,
        contactPhone,
        contactEmail,
        address,
      });

      if (updatedTenant) {
        res.json(updatedTenant);
      } else {
        res.status(404).json({ message: "Tenant not found" });
      }
    } catch (error) {
      console.error("Error updating tenant:", error);
      res.status(500).json({ message: "Failed to update tenant" });
    }
  });

  // System admin delete tenant
  app.delete("/api/tenants/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user?.role !== 'system_admin') {
        return res.status(403).json({ message: "System admin access required" });
      }

      const tenantId = req.params.id;
      const success = await storage.deleteTenant(tenantId);

      if (success) {
        res.json({ message: "Tenant deleted successfully" });
      } else {
        res.status(404).json({ message: "Tenant not found" });
      }
    } catch (error) {
      console.error("Error deleting tenant:", error);
      res.status(500).json({ message: "Failed to delete tenant" });
    }
  });

  // Super Admin Routes for User Management
  app.get("/api/admin/tenants/:tenantId/users", authenticateToken, async (req: any, res) => {
    try {
      // Only allow system admin users
      if (req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. System admin required." });
      }

      const users = await storage.getUsersByTenant(req.params.tenantId);
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error) {
      console.error('Error fetching tenant users:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/admin/tenants/:tenantId/users", authenticateToken, async (req: any, res) => {
    try {
      // Only allow system admin users
      if (req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. System admin required." });
      }

      // Verify the tenant exists
      const tenant = await storage.getTenant(req.params.tenantId);
      if (!tenant) {
        return res.status(404).json({ message: "Tenant not found" });
      }

      const userData = { ...req.body, tenantId: req.params.tenantId };
      const validatedData = insertUserSchema.parse(userData);
      
      // Hash the password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      const userWithHashedPassword = { ...validatedData, password: hashedPassword };
      
      const user = await storage.createUser(userWithHashedPassword);
      const { password, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error('Error creating user:', error);
      if (error instanceof Error && error.message.includes('unique constraint')) {
        res.status(400).json({ message: "Username already exists" });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.patch("/api/admin/tenants/users/:userId", authenticateToken, async (req: any, res) => {
    try {
      // Only allow system admin users
      if (req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. System admin required." });
      }

      const updateData = { ...req.body };
      
      // Hash password if provided
      if (updateData.password) {
        updateData.password = await bcrypt.hash(updateData.password, 10);
      }
      
      const user = await storage.updateUserAsAdmin(req.params.userId, updateData);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/admin/tenants/users/:userId", authenticateToken, async (req: any, res) => {
    try {
      // Only allow system admin users
      if (req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. System admin required." });
      }

      const success = await storage.deleteUserAsAdmin(req.params.userId);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Customer-Vehicle Upload Routes (Admin only)
  app.get("/api/admin/export-customer-vehicles", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }

      const tenantId = req.user.role === 'system_admin' ? null : req.user.tenantId;
      const excelData = await storage.exportCustomerVehiclesToExcel(tenantId);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="customer_vehicles_export.xlsx"');
      res.send(excelData);
    } catch (error) {
      console.error('Error exporting customer-vehicle data:', error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  app.get("/api/admin/template-customer-vehicles", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }

      console.log('Generating customer-vehicle template...');
      const templateData = await storage.getCustomerVehicleTemplate();
      console.log('Template data generated, size:', templateData.length);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="customer_vehicles_template.xlsx"');
      res.send(templateData);
      console.log('Template sent to client');
    } catch (error) {
      console.error('Error generating template:', error);
      res.status(500).json({ message: "Failed to generate template" });
    }
  });

  app.post("/api/admin/import-customer-vehicles", authenticateToken, csvUpload.single('file'), async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const tenantId = req.user.role === 'system_admin' ? null : req.user.tenantId;
      const result = await storage.importCustomerVehicleData(req.file.buffer, tenantId);
      
      res.json(result);
    } catch (error) {
      console.error('Error importing customer-vehicle data:', error);
      res.status(500).json({ message: error.message || "Failed to import data" });
    }
  });

  // CSV Export/Import Routes (Admin only)
  app.get("/api/admin/export/:tableName", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }

      const { tableName } = req.params;
      const tenantId = req.user.role === 'system_admin' ? null : req.user.tenantId;
      
      const csvData = await storage.exportTableToCSV(tableName, tenantId);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${tableName}_export.csv"`);
      res.send(csvData);
    } catch (error) {
      console.error('Error exporting data:', error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  app.get("/api/admin/template/:tableName", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }

      const { tableName } = req.params;
      const templateData = await storage.getCSVTemplate(tableName);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${tableName}_template.csv"`);
      res.send(templateData);
    } catch (error) {
      console.error('Error generating template:', error);
      res.status(500).json({ message: "Failed to generate template" });
    }
  });

  app.post("/api/admin/import/:tableName", authenticateToken, csvUpload.single('file'), async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'system_admin') {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { tableName } = req.params;
      const tenantId = req.user.role === 'system_admin' ? null : req.user.tenantId;
      
      const result = await storage.importCSVData(tableName, req.file.path, tenantId);
      
      res.json(result);
    } catch (error) {
      console.error('Error importing data:', error);
      res.status(500).json({ message: "Failed to import data" });
    }
  });

  // User routes (protected)
  app.get("/api/users", authenticateToken, async (req: any, res) => {
    try {
      const users = await storage.getUsersByTenant(req.user.tenantId);
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get technicians with workload and skill data for assignment
  app.get("/api/users/technicians-for-assignment", authenticateToken, async (req: any, res) => {
    try {
      const serviceType = req.query.serviceType; // Optional service type for skill relevance
      const techniciansWithData = await storage.getTechniciansForAssignment(req.user.tenantId, serviceType);
      res.json(techniciansWithData);
    } catch (error) {
      console.error('Error fetching technicians for assignment:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/users", authenticateToken, async (req: any, res) => {
    try {
      // First verify the tenant exists
      const tenant = await storage.getTenant(req.user.tenantId);
      if (!tenant) {
        return res.status(400).json({ 
          message: "Your session is invalid. Please log out and log back in." 
        });
      }

      const userData = { ...req.body, tenantId: req.user.tenantId };
      const validatedData = insertUserSchema.parse(userData);
      
      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword
      });
      
      const { password, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      console.error('Error creating user:', error);
      if (error.code === '23503') {
        res.status(400).json({ 
          message: "Your session is invalid. Please log out and log back in." 
        });
      } else {
        res.status(400).json({ message: "Invalid user data" });
      }
    }
  });

  app.patch("/api/users/:id", authenticateToken, async (req: any, res) => {
    try {
      // Only admins can update users
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only administrators can update users" });
      }
      
      const userId = req.params.id;
      const updateData = { ...req.body };
      
      // If password is provided, hash it
      if (updateData.password) {
        updateData.password = await bcrypt.hash(updateData.password, 10);
      }
      
      const user = await storage.updateUser(userId, updateData, req.user.tenantId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get technicians for dropdown selection
  app.get("/api/users/technicians", authenticateToken, async (req: any, res) => {
    try {
      const users = await storage.getUsersByTenant(req.user.tenantId);
      const technicians = users
        .filter(user => user.role === 'technician')
        .map(({ password, ...user }) => ({ ...user, name: user.fullName }));
      res.json(technicians);
    } catch (error: any) {
      console.error('Error fetching technicians:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/users/:id", authenticateToken, async (req: any, res) => {
    try {
      // Only admins can delete users
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only administrators can delete users" });
      }
      
      const userId = req.params.id;
      await storage.deleteUser(userId, req.user.tenantId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Customer routes (protected)
  app.get("/api/customers", authenticateToken, async (req: any, res) => {
    try {
      const customers = await storage.getCustomersByTenant(req.user.tenantId);
      res.json(customers);
    } catch (error) {
      console.error('Error fetching customers:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/customers", authenticateToken, async (req: any, res) => {
    try {
      const customerData = { ...req.body, tenantId: req.user.tenantId };
      
      // Validate customer data without vehicles field
      const { vehicles, ...customerFields } = customerData;
      const validatedCustomerData = insertCustomerSchema.parse(customerFields);
      
      // Combine validated customer data with vehicles
      const dataWithVehicles = {
        ...validatedCustomerData,
        vehicles: vehicles || []
      };
      
      const customer = await storage.createCustomer(dataWithVehicles);
      res.status(201).json(customer);
    } catch (error) {
      console.error('Error creating customer:', error);
      res.status(400).json({ message: "Invalid customer data" });
    }
  });

  app.patch("/api/customers/:id", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const updatedCustomer = await storage.updateCustomer(id, updateData, req.user.tenantId);
      if (!updatedCustomer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      res.json(updatedCustomer);
    } catch (error) {
      console.error('Error updating customer:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/customers/:id", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      const deleted = await storage.deleteCustomer(id, req.user.tenantId);
      if (!deleted) {
        return res.status(404).json({ message: "Customer not found" });
      }
      
      res.json({ message: "Customer deleted successfully" });
    } catch (error) {
      console.error('Error deleting customer:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Vehicle routes (protected)
  app.post("/api/vehicles", authenticateToken, async (req: any, res) => {
    try {
      const vehicleData = { ...req.body, tenantId: req.user.tenantId };
      const validatedData = insertVehicleSchema.parse(vehicleData);
      const vehicle = await storage.createVehicle(validatedData);
      res.status(201).json(vehicle);
    } catch (error) {
      console.error('Error creating vehicle:', error);
      res.status(400).json({ message: "Invalid vehicle data" });
    }
  });

  // Service Request routes (protected)
  app.get("/api/service-requests", authenticateToken, async (req: any, res) => {
    try {
      const requests = await storage.getServiceRequestsByTenant(req.user.tenantId);
      res.json(requests);
    } catch (error) {
      console.error('Error fetching service requests:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/service-requests/technician", authenticateToken, async (req: any, res) => {
    try {
      const requests = await storage.getServiceRequestsByTechnician(req.user.userId, req.user.tenantId);
      res.json(requests);
    } catch (error) {
      console.error('Error fetching technician requests:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/service-requests", authenticateToken, async (req: any, res) => {
    try {
      const requestData = { ...req.body, tenantId: req.user.tenantId };
      const validatedData = insertServiceRequestSchema.parse(requestData);
      const serviceRequest = await storage.createServiceRequest({ ...validatedData, tenantId: req.user.tenantId });
      res.status(201).json(serviceRequest);
    } catch (error) {
      console.error('Error creating service request:', error);
      res.status(400).json({ message: "Invalid service request data" });
    }
  });

  app.get("/api/service-requests/:id", authenticateToken, async (req: any, res) => {
    try {
      const request = await storage.getServiceRequest(req.params.id, req.user.tenantId);
      if (!request) {
        return res.status(404).json({ message: "Service request not found" });
      }
      res.json(request);
    } catch (error) {
      console.error('Error fetching service request:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/service-requests/:id", authenticateToken, async (req: any, res) => {
    try {
      // Allow supervisors and admins to update service requests
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied. Supervisor or Admin role required to update service requests." });
      }
      
      const { id } = req.params;
      const updateData = req.body;
      
      const updatedRequest = await storage.updateServiceRequest(id, updateData, req.user.tenantId);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error updating service request:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/service-requests/:id/status", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const updatedRequest = await storage.updateServiceRequestStatus(id, status, req.user.tenantId);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error updating service request status:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/service-requests/:id/assign", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { technicianId } = req.body;
      
      const updatedRequest = await storage.assignTechnician(id, technicianId, req.user.tenantId);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error assigning technician:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // New route for multi-technician reassignment
  app.patch("/api/service-requests/:id/reassign-technicians", authenticateToken, async (req: any, res) => {
    try {
      // Allow supervisors and admins to reassign technicians
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied. Supervisor or Admin role required to reassign technicians." });
      }

      const { id } = req.params;
      const { technicianIds } = req.body;
      
      if (!Array.isArray(technicianIds)) {
        return res.status(400).json({ message: "technicianIds must be an array" });
      }

      const updatedRequest = await storage.reassignTechnicians(id, technicianIds, req.user.tenantId);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error reassigning technicians:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/service-requests/:id", authenticateToken, async (req: any, res) => {
    try {
      // Only admin users can delete service requests
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied. Admin role required to delete service requests." });
      }

      const { id } = req.params;
      const success = await storage.deleteServiceRequest(id, req.user.tenantId);

      if (!success) {
        return res.status(404).json({ message: "Service request not found or could not be deleted" });
      }

      res.status(200).json({ message: "Service request deleted successfully" });
    } catch (error) {
      console.error('Error deleting service request:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/service-requests/:id/send-for-approval", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      const updatedRequest = await storage.sendForManufacturerApproval(id, req.user.tenantId);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error sending for manufacturer approval:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/service-requests/:id/send-for-approval", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      const updatedRequest = await storage.sendForManufacturerApproval(id, req.user.tenantId);
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error sending for approval:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Manufacturer approval routes
  app.get("/api/approvals", authenticateToken, async (req: any, res) => {
    try {
      // Only manufacturer role can access approvals
      if (req.user.role !== 'manufacturer') {
        return res.status(403).json({ message: "Only manufacturers can access approvals" });
      }
      
      const approvals = await storage.getServiceRequestsForManufacturerApproval(req.user.tenantId);
      
      // Enhance each request with parts usage and job card information
      const enhancedApprovals = await Promise.all(approvals.map(async (request) => {
        const partsUsage = await storage.getServicePartsUsageByServiceRequest(request.id, req.user.tenantId);
        const jobCard = await storage.getJobCardByServiceRequest(request.id, req.user.tenantId);
        return {
          ...request,
          partsUsage,
          jobCard
        };
      }));
      
      res.json(enhancedApprovals);
    } catch (error) {
      console.error('Error fetching approvals:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/approvals/:id", authenticateToken, async (req: any, res) => {
    try {
      // Only manufacturer role can approve/reject
      if (req.user.role !== 'manufacturer') {
        return res.status(403).json({ message: "Only manufacturers can approve/reject requests" });
      }
      
      const { id } = req.params;
      const { status } = req.body;
      
      let updatedRequest;
      if (status === 'approved') {
        updatedRequest = await storage.approveServiceRequest(id, req.user.tenantId);
        
        // Notify warehouse when request is approved - status changed to "awaiting_parts"
        console.log(`✅ Service request ${id} approved - status changed to "Pending Warehouse" for parts distribution`);
      } else if (status === 'rejected') {
        updatedRequest = await storage.rejectServiceRequest(id, req.user.tenantId);
      } else {
        return res.status(400).json({ message: "Invalid status. Use 'approved' or 'rejected'" });
      }
      
      if (!updatedRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error updating approval:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Individual part approval/rejection routes
  app.patch("/api/parts/:partId/approve", authenticateToken, async (req: any, res) => {
    try {
      // Only manufacturer role can approve parts
      if (req.user.role !== 'manufacturer') {
        return res.status(403).json({ message: "Only manufacturers can approve parts" });
      }
      
      const { partId } = req.params;
      const updatedPart = await storage.approveServicePart(partId, req.user.id, req.user.tenantId);
      
      if (!updatedPart) {
        return res.status(404).json({ message: "Part not found" });
      }
      
      res.json(updatedPart);
    } catch (error) {
      console.error('Error approving part:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/parts/:partId/reject", authenticateToken, async (req: any, res) => {
    try {
      // Only manufacturer role can reject parts
      if (req.user.role !== 'manufacturer') {
        return res.status(403).json({ message: "Only manufacturers can reject parts" });
      }
      
      const { partId } = req.params;
      const { rejectionReason } = req.body;
      
      if (!rejectionReason || rejectionReason.trim() === '') {
        return res.status(400).json({ message: "Rejection reason is required" });
      }
      
      const updatedPart = await storage.rejectServicePart(partId, rejectionReason, req.user.id, req.user.tenantId);
      
      if (!updatedPart) {
        return res.status(404).json({ message: "Part not found" });
      }
      
      res.json(updatedPart);
    } catch (error) {
      console.error('Error rejecting part:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Media routes for service requests
  app.get("/api/service-requests/:id/media", authenticateToken, async (req: any, res) => {
    try {
      const { id } = req.params;
      const mediaFiles = await storage.getMediaByServiceRequest(id, req.user.tenantId);
      res.json(mediaFiles);
    } catch (error) {
      console.error('Error fetching media:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Serve media files
  app.get("/api/media/:mediaId", authenticateToken, async (req: any, res) => {
    try {
      const mediaId = req.params.mediaId;
      const media = await storage.getMediaById(mediaId);
      
      if (!media) {
        return res.status(404).json({ message: "Media not found" });
      }
      
      // Check if user has access to this media (same tenant)
      if (media.tenantId !== req.user.tenantId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Check if file exists
      if (!existsSync(media.filePath)) {
        return res.status(404).json({ message: "File not found on disk" });
      }
      
      // Set appropriate headers
      res.setHeader('Content-Type', media.fileType);
      res.setHeader('Content-Disposition', `inline; filename="${media.fileName}"`);
      
      // Stream the file
      const fileStream = createReadStream(media.filePath);
      fileStream.pipe(res);
      
    } catch (error) {
      console.error('Error serving media:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Download media files
  app.get("/api/media/:mediaId/download", authenticateToken, async (req: any, res) => {
    try {
      const mediaId = req.params.mediaId;
      const media = await storage.getMediaById(mediaId);
      
      if (!media) {
        return res.status(404).json({ message: "Media not found" });
      }
      
      // Check if user has access to this media (same tenant)
      if (media.tenantId !== req.user.tenantId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Check if file exists
      if (!existsSync(media.filePath)) {
        return res.status(404).json({ message: "File not found on disk" });
      }
      
      // Set download headers
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${media.fileName}"`);
      
      // Stream the file
      const fileStream = createReadStream(media.filePath);
      fileStream.pipe(res);
      
    } catch (error) {
      console.error('Error downloading media:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Inventory routes (protected)
  app.get("/api/inventory", authenticateToken, async (req: any, res) => {
    try {
      const inventoryItems = await storage.getInventoryByTenant(req.user.tenantId);
      res.json(inventoryItems);
    } catch (error) {
      console.error('Error fetching inventory:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/inventory", authenticateToken, async (req: any, res) => {
    try {
      const inventoryData = { ...req.body, tenantId: req.user.tenantId };
      const validatedData = insertInventorySchema.parse(inventoryData);
      const inventoryItem = await storage.createInventoryItem(validatedData);
      res.status(201).json(inventoryItem);
    } catch (error) {
      console.error('Error creating inventory item:', error);
      res.status(400).json({ message: "Invalid inventory data" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", authenticateToken, async (req: any, res) => {
    try {
      const requests = await storage.getServiceRequestsByTenant(req.user.tenantId);
      const inventory = await storage.getInventoryByTenant(req.user.tenantId);
      
      const stats = {
        totalRequests: requests.length,
        pendingRequests: requests.filter(r => r.status === 'pending').length,
        inProgressRequests: requests.filter(r => r.status === 'in_progress').length,
        completedRequests: requests.filter(r => r.status === 'completed').length,
        totalParts: inventory.length,
        lowStockCount: inventory.filter(i => (i.currentStock || 0) <= (i.minStock || 0)).length,
        partsUsedMonth: 0, // TODO: Calculate from technician logs
        stockValue: 0 // Removed as requested - no stock value tracking
      };
      
      res.json(stats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Customer lookup by chassis number (public route)
  app.get("/api/lookup-customer/:tenantId/:chassisNumber", async (req: any, res) => {
    try {
      const { tenantId, chassisNumber } = req.params;
      const customer = await storage.lookupCustomerByChassisNumber(tenantId, chassisNumber);
      
      if (customer) {
        res.json({ 
          customerName: customer.name,
          customerPhone: customer.phone,
          customerAlternatePhone: customer.alternatePhone,
          currentLocation: customer.address // Also include location for service requests
        });
      } else {
        res.json({ 
          customerName: null,
          customerPhone: null,
          customerAlternatePhone: null,
          currentLocation: null
        });
      }
    } catch (error) {
      console.error("Error looking up customer:", error);
      res.status(500).json({ error: "Failed to lookup customer" });
    }
  });

  // Customer service request submission (public route)
  app.post("/api/customer-service-request/:tenantId", upload.any(), async (req: any, res) => {
    try {
      console.log("Received customer service request:");
      console.log("Body:", req.body);
      console.log("Files:", req.files ? req.files.length : 0);
      
      const tenantId = req.params.tenantId;
      const serviceRequest = await storage.createCustomerServiceRequest(req.body, tenantId);
      console.log("Created service request:", serviceRequest.id, serviceRequest.ticketNumber);
      
      // Process and store uploaded files as media with compression
      if (req.files && req.files.length > 0) {
        console.log("Processing", req.files.length, "uploaded files with compression");
        for (const file of req.files) {
          console.log("Processing file:", file.originalname, file.mimetype, file.size, "bytes");
          
          let processedFile;
          
          // Compress images, keep videos as-is for now
          if (file.mimetype.startsWith('image/')) {
            // Compress image with 80% quality
            processedFile = await compressAndSaveImage(file.buffer, file.originalname, file.fieldname, 80);
            
            const mediaData = {
              serviceRequestId: serviceRequest.id,
              tenantId: tenantId,
              fileName: file.originalname,
              filePath: processedFile.filePath,
              fileType: file.mimetype.startsWith('image/png') ? 'image/jpeg' : file.mimetype, // PNG converted to JPEG
              fileSize: processedFile.size
            };
            
            const media = await storage.createMediaForServiceRequest(mediaData);
            console.log("Created compressed media record:", media.id, "- Size reduced to", processedFile.size, "bytes");
          } else if (file.mimetype.startsWith('video/')) {
            // For videos, save without compression for now
            const uploadDir = path.join(process.cwd(), 'uploads');
            const timestamp = Date.now();
            const randomId = Math.round(Math.random() * 1E9);
            const ext = path.extname(file.originalname);
            const filename = `${file.fieldname}-${timestamp}-${randomId}${ext}`;
            const filePath = path.join(uploadDir, filename);
            
            await fs.writeFile(filePath, file.buffer);
            
            const mediaData = {
              serviceRequestId: serviceRequest.id,
              tenantId: tenantId,
              fileName: file.originalname,
              filePath: filePath,
              fileType: file.mimetype,
              fileSize: file.size
            };
            
            const media = await storage.createMediaForServiceRequest(mediaData);
            console.log("Created video media record:", media.id);
          }
        }
      }
      
      res.status(201).json({
        success: true,
        ticketNumber: serviceRequest.ticketNumber,
        message: "Service request submitted successfully"
      });
    } catch (error) {
      console.error('Error creating customer service request:', error);
      res.status(400).json({ message: "Failed to submit service request", error: error.message });
    }
  });

  // Analytics routes (protected)
  app.get("/api/analytics/:timeRange", authenticateToken, async (req: any, res) => {
    try {
      // Mock analytics data for now - can be replaced with real calculations
      const analyticsData = {
        totalRequests: 248,
        avgResponseTime: 2.4,
        customerSatisfaction: 4.8,
        revenueImpact: 2420000
      };
      res.json(analyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Technician work analytics
  app.get("/api/analytics/technicians/:timeRange", authenticateToken, async (req: any, res) => {
    try {
      const { timeRange } = req.params;
      const tenantId = req.user.tenantId;
      
      // Calculate date range
      const now = new Date();
      let startDate = new Date();
      
      switch (timeRange) {
        case '7d':
          startDate.setDate(now.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(now.getDate() - 30);
          break;
        case '90d':
          startDate.setDate(now.getDate() - 90);
          break;
        case '1y':
          startDate.setFullYear(now.getFullYear() - 1);
          break;
        default:
          startDate.setDate(now.getDate() - 30);
      }

      // Get technician work data
      const workData = await storage.getTechnicianWorkAnalytics(tenantId, startDate, now);
      res.json(workData);
    } catch (error) {
      console.error('Error fetching technician analytics:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Approvals routes (protected)
  app.get("/api/approvals", authenticateToken, async (req: any, res) => {
    try {
      // For now, return service requests that need approval
      const requests = await storage.getServiceRequestsByTenant(req.user.tenantId);
      const approvals = requests.filter(r => r.type === 'warranty_claim' || r.priority === 'urgent').map(r => ({
        ...r,
        status: 'pending',
        estimatedCost: Math.floor(Math.random() * 50000) + 5000
      }));
      res.json(approvals);
    } catch (error) {
      console.error('Error fetching approvals:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/approvals/:id", authenticateToken, async (req: any, res) => {
    try {
      const { status } = req.body;
      const approvalId = req.params.id;
      
      let updatedRequest;
      if (status === 'approved') {
        // Use the proper approval method that handles parts workflow
        updatedRequest = await storage.approveServiceRequest(approvalId, req.user.tenantId);
      } else {
        // Reject the request
        updatedRequest = await storage.rejectServiceRequest(approvalId, req.user.tenantId);
      }
      
      res.json(updatedRequest);
    } catch (error) {
      console.error('Error updating approval:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Smart assignment API endpoint
  app.post("/api/smart-assignment", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin' && req.user.role !== 'operator') {
        return res.status(403).json({ message: "Access denied" });
      }

      const { serviceType, priority } = req.body;
      
      // Get all evaluations and technicians
      const evaluations = await storage.getEmployeeEvaluations(req.user.tenantId);
      const technicians = await storage.getUsersByTenant(req.user.tenantId);
      const technicianUsers = technicians.filter(user => user.role === 'technician');
      
      // Define scoring weights for different service types
      const scoreMap: Record<string, Record<string, number>> = {
        'engine_repair': {
          'engineSection': 40,
          'lubricantsOils': 20,
          'chassisSection': 20,
          'canLoadUnloadMachine': 20
        },
        'harvesting_issue': {
          'canHarvestMachine': 50,
          'cutterBarSection': 30,
          'threshingSection': 20
        },
        'mechanical_repair': {
          'chassisSection': 30,
          'engineSection': 25,
          'lubricantsOils': 15,
          'sieveBoxAndAugers': 15,
          'grainTankAndAugers': 15
        }
      };

      const weights = scoreMap[serviceType] || scoreMap['mechanical_repair'];
      
      // Score technicians based on their skills
      const scoredTechnicians = evaluations.map(evaluation => {
        let totalScore = 0;
        let maxPossibleScore = 0;

        Object.entries(weights).forEach(([skill, weight]) => {
          const skillLevel = (evaluation as any)[skill];
          const skillScore = {
            'expert': 4,
            'moderate': 3,
            'training': 2,
            'cannot': 1
          }[skillLevel] || 0;
          
          totalScore += skillScore * weight;
          maxPossibleScore += 4 * weight;
        });

        const technician = technicians.find(t => t.id === evaluation.employeeId);
        return {
          technicianId: evaluation.employeeId,
          technicianName: technician?.fullName,
          score: (totalScore / maxPossibleScore) * 100,
          skillBreakdown: Object.entries(weights).map(([skill, weight]) => ({
            skill,
            level: (evaluation as any)[skill],
            weight
          }))
        };
      }).sort((a, b) => b.score - a.score);

      res.json({
        serviceType,
        recommendedTechnicians: scoredTechnicians.slice(0, 5),
        criteria: weights
      });
    } catch (error: any) {
      console.error('Error in smart assignment:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Employee Evaluation routes (admin only)
  app.put("/api/employee-evaluations/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const { id } = req.params;
      const updatedEvaluation = await storage.updateEmployeeEvaluation(id, req.body, req.user.tenantId);
      res.json(updatedEvaluation);
    } catch (error) {
      console.error('Error updating employee evaluation:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/employee-evaluations", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can view employee evaluations" });
      }
      const evaluations = await storage.getEmployeeEvaluations(req.user.tenantId);
      res.json(evaluations);
    } catch (error) {
      console.error('Error fetching employee evaluations:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/employee-evaluations", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can create employee evaluations" });
      }
      
      const evaluationData = {
        ...req.body,
        tenantId: req.user.tenantId,
        evaluatedBy: req.user.id,
        evaluationDate: new Date()
      };
      
      const evaluation = await storage.createEmployeeEvaluation(evaluationData);
      res.status(201).json(evaluation);
    } catch (error) {
      console.error('Error creating employee evaluation:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/employee-evaluations/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can view employee evaluations" });
      }
      
      const evaluation = await storage.getEmployeeEvaluationById(req.params.id, req.user.tenantId);
      if (!evaluation) {
        return res.status(404).json({ message: "Evaluation not found" });
      }
      res.json(evaluation);
    } catch (error) {
      console.error('Error fetching employee evaluation:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/employee-evaluations/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can update employee evaluations" });
      }
      
      const evaluation = await storage.updateEmployeeEvaluation(req.params.id, req.body, req.user.tenantId);
      if (!evaluation) {
        return res.status(404).json({ message: "Evaluation not found" });
      }
      res.json(evaluation);
    } catch (error) {
      console.error('Error updating employee evaluation:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/employee-evaluations/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can delete employee evaluations" });
      }
      
      await storage.deleteEmployeeEvaluation(req.params.id, req.user.tenantId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting employee evaluation:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/employee-evaluations/employee/:employeeId", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only admins can view employee evaluations" });
      }
      
      const evaluations = await storage.getEmployeeEvaluationsByEmployee(req.params.employeeId, req.user.tenantId);
      res.json(evaluations);
    } catch (error) {
      console.error('Error fetching employee evaluations:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Technician Logs routes
  app.post("/api/technician-logs", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'technician') {
        return res.status(403).json({ message: "Only technicians can create work logs" });
      }
      
      const logData = {
        ...req.body,
        tenantId: req.user.tenantId,
        technicianId: req.user.userId,
        timeSpent: Math.round(parseFloat(req.body.hoursSpent) * 60), // Convert hours to minutes
        workDescription: req.body.description,
        partsUsed: req.body.partsUsed || null
      };
      
      const validatedData = insertTechnicianLogSchema.parse(logData);
      const log = await storage.createTechnicianLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      console.error('Error creating technician log:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/technician-logs/request/:serviceRequestId", authenticateToken, async (req: any, res) => {
    try {
      const logs = await storage.getTechnicianLogsByRequest(req.params.serviceRequestId, req.user.tenantId);
      res.json(logs);
    } catch (error) {
      console.error('Error fetching technician logs:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Job Cards routes (protected)
  app.get("/api/job-cards", authenticateToken, async (req: any, res) => {
    try {
      const jobCards = await storage.getJobCardsByTenant(req.user.tenantId);
      res.json(jobCards);
    } catch (error) {
      console.error('Error fetching job cards:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get job card by service request ID
  app.get("/api/job-cards/by-request/:requestId", authenticateToken, async (req: any, res) => {
    try {
      const jobCard = await storage.getJobCardByServiceRequest(req.params.requestId, req.user.tenantId);
      if (!jobCard) {
        return res.status(404).json({ message: "Job card not found" });
      }
      res.json(jobCard);
    } catch (error) {
      console.error('Error fetching job card by request:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/job-cards", authenticateToken, async (req: any, res) => {
    try {
      // Allow admins and operators to create job cards, not just supervisors
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin' && req.user.role !== 'operator') {
        return res.status(403).json({ message: "Access denied" });
      }

      // Check if job card already exists for this service request
      const existingJobCard = await storage.getJobCardByServiceRequest(req.body.serviceRequestId, req.user.tenantId);
      if (existingJobCard) {
        return res.json(existingJobCard); // Return existing job card instead of error
      }

      // Get service request details to auto-populate job card
      const serviceRequest = await storage.getServiceRequest(req.body.serviceRequestId, req.user.tenantId);
      if (!serviceRequest) {
        return res.status(404).json({ message: "Service request not found" });
      }

      // Generate job card number
      const today = new Date();
      const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
      const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const jobCardNumber = `JOB-${dateStr}-${randomNum}`;

      const jobCardData = {
        ...req.body,
        tenantId: req.user.tenantId,
        serviceRequestId: req.body.serviceRequestId,
        jobCardNumber,
        issuesReported: serviceRequest.description || "Initial assessment required",
        estimatedHours: req.body.estimatedHours || null,
        assignedTechnicianId: req.body.assignedTechnicianId || null,
        status: 'created',
        meterReading: serviceRequest.meterReading || serviceRequest.kmsDriven || 0,
        serviceType: serviceRequest.type || serviceRequest.serviceType,
        workInstructions: req.body.workInstructions || null,
        partsUsage: JSON.stringify([]) // Initialize empty parts usage
      };

      const jobCard = await storage.createJobCard(jobCardData, req.user.userId);
      
      // Always update status to in_progress when job card is created
      await storage.updateServiceRequest(req.body.serviceRequestId, {
        assignedTechnicianId: jobCardData.assignedTechnicianId || null,
        status: 'in_progress'
      }, req.user.tenantId);
      
      res.status(201).json(jobCard);
    } catch (error) {
      console.error('Error creating job card:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/job-cards/:id", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only supervisors can edit job cards" });
      }

      const { id } = req.params;
      // Filter out timestamp fields and handle arrays properly
      const { issuesReported, partsUsage, createdAt, updatedAt, ...otherData } = req.body;
      const updateData = { 
        ...otherData,
        ...(issuesReported && { issuesReported: typeof issuesReported === 'string' ? issuesReported : JSON.stringify(issuesReported) }),
        ...(partsUsage && { partsUsage: typeof partsUsage === 'string' ? partsUsage : JSON.stringify(partsUsage) })
      };
      
      const updatedJobCard = await storage.updateJobCard(id, updateData, req.user.tenantId);
      if (!updatedJobCard) {
        return res.status(404).json({ message: "Job card not found" });
      }

      // If parts were added to the job card, create service parts usage records
      if (updateData.partsUsage) {
        const partsArray = typeof updateData.partsUsage === 'string' ? JSON.parse(updateData.partsUsage) : updateData.partsUsage;
        
        if (Array.isArray(partsArray) && partsArray.length > 0) {
          // Delete existing parts usage for this job card
          await storage.deleteServicePartsUsageByJobCard(updatedJobCard.id, req.user.tenantId);
          
          // Create new parts usage records
          for (const part of partsArray) {
            if (part.partNumber && part.partName && part.quantity) {
              await storage.createServicePartsUsage({
                tenantId: req.user.tenantId,
                serviceRequestId: updatedJobCard.serviceRequestId,
                jobCardId: updatedJobCard.id,
                partNumber: part.partNumber,
                partName: part.partName,
                quantity: parseInt(part.quantity),

                status: "used_during_service" as any,
                usedBy: updatedJobCard.assignedTechnicianId,
                notes: part.notes || null
              });
            }
          }
        }
      }
      
      // Update service request with assigned technician if changed
      if (updateData.assignedTechnicianId && updatedJobCard.serviceRequestId) {
        await storage.updateServiceRequest(updatedJobCard.serviceRequestId, {
          assignedTechnicianId: updateData.assignedTechnicianId,
          status: 'in_progress'
        }, req.user.tenantId);
      }
      
      res.json(updatedJobCard);
    } catch (error) {
      console.error('Error updating job card:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/job-cards/:id/close", authenticateToken, async (req: any, res) => {
    try {
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only supervisors can close job cards" });
      }

      const jobCard = await storage.closeJobCard(req.params.id, req.user.tenantId);
      res.json(jobCard);
    } catch (error) {
      console.error('Error closing job card:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Parts Replacement Tracking endpoint
  app.get("/api/parts-replacement-tracking", authenticateToken, async (req: any, res) => {
    try {
      // Admin and supervisor roles can access full parts tracking
      if (req.user.role !== 'admin' && req.user.role !== 'supervisor') {
        return res.status(403).json({ message: "Access denied - admin or supervisor role required" });
      }
      
      const partsTracking = await storage.getPartsReplacementTracking(req.user.tenantId);
      res.json(partsTracking);
    } catch (error) {
      console.error('Error fetching parts replacement tracking:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Acknowledge part collection
  app.post("/api/parts/:id/acknowledge-collection", authenticateToken, async (req: any, res) => {
    try {
      // Only supervisors and admins can acknowledge collection
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Only supervisors can acknowledge part collection" });
      }

      const servicePartsUsageId = req.params.id;
      const updatedPart = await storage.acknowledgePartCollection(
        servicePartsUsageId, 
        req.user.userId, 
        req.user.tenantId
      );
      
      res.json(updatedPart);
    } catch (error) {
      console.error('Error acknowledging part collection:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Get warehouse operation details for a part
  app.get("/api/parts/:id/warehouse-details", authenticateToken, async (req: any, res) => {
    try {
      // Supervisors and admins can view warehouse details
      if (req.user.role !== 'supervisor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const servicePartsUsageId = req.params.id;
      const warehouseDetails = await storage.getWarehouseOperationByPartsUsageId(
        servicePartsUsageId, 
        req.user.tenantId
      );
      
      res.json(warehouseDetails);
    } catch (error) {
      console.error('Error fetching warehouse details:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Warehouse Operations routes
  app.get("/api/warehouse/approved-parts", authenticateToken, async (req: any, res) => {
    try {
      // Warehouse role can see approved parts awaiting distribution
      if (req.user.role !== 'manufacturer_warehouse') {
        return res.status(403).json({ message: "Only warehouse role can access approved parts" });
      }
      
      const approvedParts = await storage.getApprovedPartsForWarehouse(req.user.tenantId);
      res.json(approvedParts);
    } catch (error) {
      console.error('Error fetching approved parts:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/warehouse/operations", authenticateToken, async (req: any, res) => {
    try {
      // Warehouse role can see their operations
      if (req.user.role !== 'manufacturer_warehouse') {
        return res.status(403).json({ message: "Only warehouse role can access operations" });
      }
      
      const operations = await storage.getWarehouseOperationsByTenant(req.user.tenantId);
      res.json(operations);
    } catch (error) {
      console.error('Error fetching warehouse operations:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/warehouse/operations", authenticateToken, upload.single('photo'), async (req: any, res) => {
    try {
      // Warehouse role can create operations
      if (req.user.role !== 'manufacturer_warehouse') {
        return res.status(403).json({ message: "Only warehouse role can create operations" });
      }
      
      let photoPath = null;
      
      // Handle file upload if photo is provided
      if (req.file) {
        try {
          const { filename, filePath } = await compressAndSaveImage(
            req.file.buffer, 
            req.file.originalname, 
            'warehouse-photo'
          );
          photoPath = filename;
        } catch (photoError) {
          console.error('Photo upload error:', photoError);
          return res.status(400).json({ message: "Failed to process photo" });
        }
      }
      
      console.log('Request body received:', req.body);
      console.log('File received:', req.file ? 'Yes' : 'No');
      
      const operationData = { 
        ...req.body, 
        tenantId: req.user.tenantId,
        photoPath: photoPath 
      };
      
      console.log('Operation data before creating:', operationData);
      
      const operation = await storage.createWarehouseOperation(operationData, req.user.userId);
      res.status(201).json(operation);
    } catch (error) {
      console.error('Error creating warehouse operation:', error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Parts Usage Confirmation Routes
  app.get("/api/parts-confirmation/available", authenticateToken, async (req: any, res) => {
    try {
      const parts = await storage.getPartsAvailableForConfirmation(req.user.tenantId);
      res.json(parts);
    } catch (error) {
      console.error("Error fetching available parts:", error);
      res.status(500).json({ message: "Failed to fetch available parts" });
    }
  });

  app.get("/api/parts-confirmation/confirmed", authenticateToken, async (req: any, res) => {
    try {
      const confirmations = await storage.getPartsUsageConfirmationsByTenant(req.user.tenantId);
      res.json(confirmations);
    } catch (error) {
      console.error("Error fetching confirmed usage:", error);
      res.status(500).json({ message: "Failed to fetch confirmed usage" });
    }
  });

  app.post("/api/parts-confirmation", authenticateToken, upload.single('photo'), async (req: any, res) => {
    try {
      let photoPath = null;
      
      // Handle file upload if photo is provided
      if (req.file) {
        const uploadResult = await compressAndSaveImage(
          req.file.buffer,
          req.file.originalname,
          'installation',
          80
        );
        photoPath = uploadResult.filename;
      }

      // Try to find the warehouse operation ID for the service parts usage
      // If no warehouse operation exists, we can still confirm the installation
      const warehouseOperation = await storage.getWarehouseOperationByServicePartsUsageId(req.body.servicePartsUsageId, req.user.tenantId);
      
      const confirmation = await storage.createPartsUsageConfirmation({
        servicePartsUsageId: req.body.servicePartsUsageId,
        tenantId: req.user.tenantId,
        confirmedBy: req.user.userId,
        warehouseOperationId: warehouseOperation?.id || null, // Allow null if no warehouse operation
        installationPhotoPath: photoPath,
        chassisNumber: req.body.chassisNumber,
        installationNotes: req.body.installationNotes,
        installationDate: new Date(req.body.installationDate)
      });
      res.json(confirmation);
    } catch (error) {
      console.error("Error creating confirmation:", error);
      res.status(500).json({ message: "Failed to create confirmation" });
    }
  });

  // Object Storage Routes for Photo Uploads
  app.post("/api/objects/upload", authenticateToken, async (req: any, res) => {
    try {
      const ObjectStorageService = require("./objectStorage").ObjectStorageService;
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  // Serve private objects (photos)
  app.get("/objects/:objectPath(*)", authenticateToken, async (req: any, res) => {
    try {
      const ObjectStorageService = require("./objectStorage").ObjectStorageService;
      const ObjectNotFoundError = require("./objectStorage").ObjectNotFoundError;
      const objectStorageService = new ObjectStorageService();
      
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: req.user.id,
        requestedPermission: "read"
      });
      
      if (!canAccess) {
        return res.sendStatus(401);
      }
      
      objectStorageService.downloadObject(objectFile, res);
    } catch (error: any) {
      console.error("Error serving object:", error);
      if (error.name === "ObjectNotFoundError") {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // WhatsApp Webhook endpoints
  // Webhook verification endpoint (GET)
  app.get('/webhook/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];
    
    // Set your webhook verification token in environment variables
    const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'your_verify_token';
    
    if (mode && token) {
      if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('WhatsApp webhook verified');
        res.status(200).send(challenge);
      } else {
        res.sendStatus(403);
      }
    } else {
      res.sendStatus(400);
    }
  });
  
  // Test endpoint to get bot responses for a phone number
  app.get('/api/whatsapp/responses/:phoneNumber', (req, res) => {
    const phoneNumber = req.params.phoneNumber;
    const responses = getTestResponses(phoneNumber);
    res.json(responses);
  });

  // Test endpoint to clear bot responses for a phone number
  app.delete('/api/whatsapp/responses/:phoneNumber', (req, res) => {
    const phoneNumber = req.params.phoneNumber;
    clearTestResponses(phoneNumber);
    res.json({ success: true });
  });

  // Test endpoint to clear chat session for a phone number
  app.delete('/api/whatsapp/session/:phoneNumber', (req, res) => {
    const phoneNumber = req.params.phoneNumber;
    clearChatSession(phoneNumber);
    res.json({ success: true });
  });

  // Test endpoint to simulate WhatsApp messages
  app.post('/api/whatsapp/test', express.json(), async (req, res) => {
    try {
      const { phoneNumber, message } = req.body;
      
      if (!phoneNumber || !message) {
        return res.status(400).json({ error: 'Phone number and message are required' });
      }

      // Create a WhatsApp message object for testing
      const whatsappMessage = {
        from: phoneNumber,
        text: {
          body: message
        },
        timestamp: new Date().toISOString()
      };

      // Process the message using the same logic as the webhook
      await processChatMessage(phoneNumber, whatsappMessage);
      
      res.json({ success: true });
    } catch (error) {
      console.error('WhatsApp test error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Webhook message receiving endpoint (POST)
  app.post('/webhook/whatsapp', webhookLimiter, express.json(), async (req, res) => {
    try {
      const body = req.body as WhatsAppWebhookPayload;
      
      // Quick response to WhatsApp
      res.status(200).send('OK');
      
      // Process webhook asynchronously
      if (body.object === 'whatsapp_business_account') {
        for (const entry of body.entry) {
          for (const change of entry.changes) {
            if (change.value.messages) {
              for (const message of change.value.messages) {
                const hasText = !!message.text;
                const hasMedia = !!(message.image || message.video || message.document);
                
                if (hasText || hasMedia) {
                  // Process the chat message with full message object for media support
                  await processChatMessage(message.from, message);
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('WhatsApp webhook error:', error);
      // Still return 200 to avoid WhatsApp retries
      if (!res.headersSent) {
        res.status(200).send('OK');
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
