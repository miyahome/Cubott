# AgriFlow SaaS - Windows Local Setup Guide

## Quick Start (Windows)

For Windows users, use the Windows-specific startup script:

```batch
start-local-windows.bat
```

Double-click this file or run it from Command Prompt/PowerShell.

## What the Script Does

1. **Checks Node.js** - Ensures Node.js is installed
2. **Runs Setup** - Creates .env file and uploads directory
3. **Database Setup** - Pushes schema to PostgreSQL
4. **Creates System Admin** - Sets up system admin user
5. **Seeds Sample Data** - Adds demo customers, vehicles, and service requests
6. **Starts Server** - Launches the application on port 5000

## Prerequisites

1. **Node.js 18+** - Download from [nodejs.org](https://nodejs.org/)
2. **PostgreSQL** - Install PostgreSQL server locally
3. **Database** - Create a database named `agriflow_local`

## PostgreSQL Setup on Windows

### Option 1: PostgreSQL Installer
1. Download from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Install with default settings
3. Remember the postgres user password
4. Open pgAdmin or command line
5. Create database: `CREATE DATABASE agriflow_local;`

### Option 2: Using Docker (if you have Docker Desktop)
```batch
docker run --name agriflow-postgres -e POSTGRES_DB=agriflow_local -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15
```

## Environment Configuration

The script creates a `.env` file with these settings:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/agriflow_local
NODE_ENV=development
```

Edit `.env` if your PostgreSQL credentials are different.

## Login Credentials

After successful setup, you can login with:

**System Admin:**
- Username: `systemadmin`
- Password: `SystemAdmin2025!`

**Sample Tenant Users (Adwitha Agros):**
- Admin: `admin` / `admin123`
- Operator: `operator1` / `admin123`
- Technician: `tech1` / `admin123`
- Manufacturer: `manufacturer1` / `admin123`
- Warehouse: `warehouse1` / `admin123`
- Supervisor: `supervisor1` / `admin123`

## Troubleshooting

### Common Issues

**1. "NODE_ENV is not recognized"**
- This is fixed in `start-local-windows.bat` which uses `set NODE_ENV=development`
- If you see this error, make sure you're using the Windows-specific script

**2. "npm error Missing script: seed"**
- The Windows script runs `npx tsx server/seed.ts` directly instead of npm script
- This bypasses the missing npm script issue

**3. "Database connection failed"**
- Check if PostgreSQL is running: `services.msc` → PostgreSQL service
- Verify database exists: Connect to PostgreSQL and check for `agriflow_local`
- Check credentials in `.env` file

**4. "Port 5000 already in use"**
- Stop other applications using port 5000
- Or change port in `server/index.ts`

**5. "Permission denied" errors**
- Run Command Prompt as Administrator
- Or use PowerShell with execution policy: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

### Manual Setup Steps (if script fails)

1. **Install dependencies:**
```batch
npm install
```

2. **Create .env file:**
Copy `.env.example` to `.env` and update database credentials

3. **Setup database:**
```batch
npx drizzle-kit push
```

4. **Create system admin:**
```batch
npx tsx server/create-system-admin.ts
```

5. **Add sample data:**
```batch
npx tsx server/seed.ts
```

6. **Start application:**
```batch
set NODE_ENV=development
npx tsx server/index.ts
```

## Features Available

- **Multi-tenant architecture** with domain-based routing
- **Service request management** with WhatsApp integration
- **Inventory tracking** with parts usage documentation
- **Technician assignment** and scheduling
- **Data management** with CSV import/export (Admin only)
- **Analytics dashboard** with reporting
- **Role-based access control** (6 user roles)

## Accessing the Application

Once started, visit:
- **Main Application**: http://localhost:5000
- **System Admin Panel**: Login with system admin credentials
- **Tenant Dashboard**: Login with tenant user credentials

## Development

To make changes and see them reflected:
1. The server auto-restarts on file changes
2. Frontend has hot module replacement
3. Database changes require running `npx drizzle-kit push`

## Support

If you encounter issues:
1. Check this troubleshooting guide
2. Verify all prerequisites are installed
3. Check the console output for specific error messages
4. Ensure PostgreSQL is running and accessible

## Next Steps

After successful setup:
1. Explore the system admin panel for tenant management
2. Create additional tenants/dealers as needed
3. Configure domain routing for production deployment
4. Set up WhatsApp webhook for customer request automation