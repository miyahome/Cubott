import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { networkInterfaces } from "os";
import redis from './redis';
import { authenticate, invalidateSession } from "./middleware/auth.js";
import { TenantMiddleware } from "./middleware/tenant.js";
import { db } from './db'; // Use named import for db

// Helper function to get local IP address for development
function getLocalIP() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const app = express();
app.set('trust proxy', 1); // Enable trust proxy for rate limiting
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Redis health check endpoint
app.get('/health', async (req, res) => {
  try {
    await redis.ping();
    res.status(200).json({ status: 'ok', redis: 'connected' });
  } catch (err: any) {
    res.status(500).json({ status: 'error', redis: 'disconnected', error: err.message });
  }
});

// Session invalidation endpoint
app.post('/api/auth/invalidate', invalidateSession);

(async () => {
  const server = await registerRoutes(app);

  // Authentication middleware (after routes to avoid public routes)
  app.use(authenticate);
  
  // Tenant context middleware
  const tenantMiddleware = new TenantMiddleware(db);
  app.use((req, res, next) => tenantMiddleware.handle(req, res, next));

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Serve the app on the port specified in the environment variable PORT
  // Default to 5001 if not specified (5000 is often used). Use 0.0.0.0 for local network access
  const port = parseInt(process.env.PORT || '5001', 10);
  const host = process.env.HOST || "0.0.0.0";
  
  server.listen({
    port,
    host,
    reusePort: process.env.NODE_ENV !== 'development', // Disable reusePort for local dev
  }, () => {
    log(`serving on port ${port}`);
    if (process.env.NODE_ENV === 'development') {
      log(`Local development URLs:`);
      log(`  - Local:   http://localhost:${port}`);
      log(`  - Network: http://${getLocalIP()}:${port}`);
    }
  });
})();

(async () => {
  const server = await registerRoutes(app);

  // Authentication middleware (after routes to avoid public routes)
  app.use(authenticate);
  
  // Tenant context middleware (using DI)
  const tenantMiddleware = new TenantMiddleware(container.resolve('db'));
  app.use((req, res, next) => tenantMiddleware.handle(req, res, next));

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Serve the app on the port specified in the environment variable PORT
  // Default to 5001 if not specified (5000 is often used). Use 0.0.0.0 for local network access
  const port = parseInt(process.env.PORT || '5001', 10);
  const host = process.env.HOST || "0.0.0.0";
  
  server.listen({
    port,
    host,
    reusePort: process.env.NODE_ENV !== 'development', // Disable reusePort for local dev
  }, () => {
    log(`serving on port ${port}`);
    if (process.env.NODE_ENV === 'development') {
      log(`Local development URLs:`);
      log(`  - Local:   http://localhost:${port}`);
      log(`  - Network: http://${getLocalIP()}:${port}`);
    }
  });
})();
