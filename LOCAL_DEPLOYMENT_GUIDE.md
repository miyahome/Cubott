# AgriFlow SaaS - Local Deployment Guide

This guide will help you run the AgriFlow application on your laptop with minimal setup.

## Prerequisites

1. **Node.js** (version 18 or higher)
   - Download from: https://nodejs.org/
   - Choose the LTS version
   - This will also install npm automatically

2. **PostgreSQL** (for database)
   - **Windows**: Download from https://www.postgresql.org/download/windows/
   - **Mac**: Use Homebrew: `brew install postgresql`
   - **Linux**: `sudo apt-get install postgresql postgresql-contrib`

3. **Git** (to clone the repository)
   - Download from: https://git-scm.com/

## Quick Setup (10 minutes)

### Step 1: Clone and Setup
```bash
# Clone the repository (replace with your actual repo URL)
git clone <your-repo-url>
cd agriflow-saas

# Install all dependencies
npm install
```

### Step 2: Database Setup
```bash
# Start PostgreSQL service
# Windows: PostgreSQL should start automatically
# Mac: brew services start postgresql
# Linux: sudo systemctl start postgresql

# Create database
createdb agriflow_local

# Or using psql:
psql -U postgres -c "CREATE DATABASE agriflow_local;"
```

### Step 3: Environment Configuration
Create a `.env` file in the root directory:
```bash
# Copy this to .env file
DATABASE_URL=postgresql://postgres:password@localhost:5432/agriflow_local
NODE_ENV=development
PORT=5000
```

**Note**: Replace `password` with your PostgreSQL password

### Step 4: Database Schema and Data
```bash
# Push database schema
npm run db:push

# Seed with initial data
npm run seed
```

### Step 5: Start the Application
```bash
# Start both frontend and backend
npm run dev
```

The application will be available at: http://localhost:5000

## Default Login Credentials

### System Admin
- **URL**: http://localhost:5000/login
- **Username**: systemadmin
- **Password**: SystemAdmin2025!

### Sample Dealers
1. **Prakash Chelluri Dealer**
   - Username: prakash
   - Password: password

2. **Adwitha Agros**
   - Username: admin
   - Password: dealerpass123

## File Structure on Your Laptop
```
agriflow-saas/
├── client/           # Frontend React app
├── server/           # Backend API
├── shared/           # Database schemas
├── uploads/          # File uploads (photos/videos)
├── local.db          # SQLite database (auto-created)
├── package.json      # Dependencies
└── LOCAL_DEPLOYMENT_GUIDE.md
```

## Troubleshooting

### Port Already in Use
If port 5000 is busy:
```bash
# Kill any process using port 5000
npx kill-port 5000

# Or change the port in package.json scripts
# Edit package.json and change 5000 to 3000
```

### Database Issues
```bash
# Reset the database
rm local.db
npm run setup-local
```

### Missing Dependencies
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

## Features Available Locally

✅ Multi-tenant dealer management
✅ Customer service requests with file uploads
✅ Inventory management
✅ Technician scheduling
✅ Job card system
✅ Parts usage tracking
✅ Employee evaluations
✅ Analytics dashboard

## Data Persistence

- All data is stored in `local.db` (SQLite file)
- Uploaded files are stored in the `uploads/` folder
- Both are preserved between restarts

## Accessing Different Tenants

1. **System Admin**: Can access all dealers and system-wide features
2. **Dealer Admin**: Can manage their own dealer's data only
3. **Operators/Technicians**: Role-based access within their dealer

## Common Route & Path Issues Fixed

✅ **Upload Directory**: Automatically created in project root
✅ **Static File Serving**: Configured for both development and production
✅ **Database Paths**: Environment-aware configuration 
✅ **Port Binding**: Works on localhost and local network
✅ **Asset Loading**: Proper path resolution for images and files
✅ **API Routes**: Consistent base URL handling
✅ **CORS Configuration**: Enabled for local development

## Super Easy Setup (One Command)

### Windows Users
1. Double-click `start-local.bat`
2. Follow the prompts
3. Open http://localhost:5000

### Mac/Linux Users  
1. Open terminal in the project folder
2. Run: `./start-local.sh`
3. Open http://localhost:5000

**Access from other devices on your network:**
- Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
- Use: `http://YOUR_LOCAL_IP:5000`
- The app automatically shows your network IP on startup!

## Manual Setup Steps

If the automatic setup doesn't work, follow these steps:

```bash
# 1. Install dependencies
npm install

# 2. Create .env file with your database credentials
echo "DATABASE_URL=postgresql://postgres:password@localhost:5432/agriflow_local" > .env
echo "NODE_ENV=development" >> .env
echo "PORT=5000" >> .env

# 3. Create database
createdb agriflow_local

# 4. Setup database schema
npm run db:push

# 5. Add sample data
npm run seed

# 6. Start application
npm run dev
```

## Folder Structure
```
agriflow-saas/
├── client/                 # React frontend
├── server/                 # Node.js backend  
├── shared/                 # Database schemas
├── uploads/                # File uploads
├── start-local.bat         # Windows startup script
├── start-local.sh          # Mac/Linux startup script
├── .env                    # Environment config (created automatically)
└── LOCAL_DEPLOYMENT_GUIDE.md
```

## Next Steps

1. **Add Your Data**: Use the CSV import feature to bulk import customers, vehicles, and inventory
2. **Create Users**: Add technicians and operators for your dealer
3. **Customize Settings**: Update dealer information and branding
4. **Test Workflows**: Try creating service requests and job cards

## Troubleshooting

### Common Issues

**Port 5000 already in use:**
```bash
# Kill any process using port 5000
npx kill-port 5000
# Or change PORT=3000 in .env file
```

**Database connection error:**
```bash
# Check PostgreSQL is running
# Windows: Check Services
# Mac: brew services list | grep postgresql
# Linux: sudo systemctl status postgresql

# Recreate database
dropdb agriflow_local
createdb agriflow_local
npm run db:push
npm run seed
```

**Module not found errors:**
```bash
# Clean reinstall
rm -rf node_modules package-lock.json
npm install
```

## Support

If you encounter any issues:
1. Check the console output for error messages  
2. Ensure PostgreSQL is running and accessible
3. Verify your .env file has correct database credentials
4. Try the troubleshooting steps above

## Production Deployment

For production deployment, you'll need:
- PostgreSQL database (cloud or server)
- Environment variables for database connection
- Production build: `npm run build`
- Process manager like PM2
- SSL certificates for HTTPS

Contact your development team for production deployment assistance.