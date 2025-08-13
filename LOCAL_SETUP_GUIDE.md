# AgriFlow Local Setup Guide

This guide will help you run AgriFlow on your local laptop with minimal effort.

## Prerequisites

1. **Node.js** (version 18 or higher) - Download from https://nodejs.org/
2. **PostgreSQL** (version 14 or higher) - Download from https://www.postgresql.org/downloads/
3. **Redis** (version 6 or higher) - Download from https://redis.io/download
   - For Windows: Use the Microsoft port https://github.com/microsoftarchive/redis/releases (version 3.2.100 recommended)
   - After installation, add Redis to your PATH environment variable
   - Start Redis server using `redis-server` command

## Super Quick Setup (2 Minutes)

### Option A: Windows Users
1. Double-click `start-local.bat`
2. Follow the prompts
3. Done! ✅

### Option B: Mac/Linux Users  
1. Run: `chmod +x start-local.sh && ./start-local.sh`
2. Follow the prompts
3. Done! ✅

### Option C: Manual Setup
1. **Download the project files**
2. **Install dependencies**: `npm install`
3. **Setup databases**:
   - Create PostgreSQL database `agriflow_local`
   - Start Redis server (run `redis-server` in a new terminal)
4. **Configure environment**: Run `node setup-local.js`
5. **Update credentials** in the `.env` file:
   - PostgreSQL connection string
   - Redis host/port (default: localhost:6379)
6. **Initialize database**: `npm run db:push && npm run seed`
7. **Start app**: `npm run dev`

## After Setup

The application will be available at: **http://localhost:5000**

## Default Login Credentials

- **Admin**: `admin@example.com` / `admin123`
- **Supervisor**: `supervisor@example.com` / `supervisor123`
- **Technician**: `tech1@example.com` / `tech123`

## Troubleshooting

### Database Connection Issues
- Make sure PostgreSQL is running on your laptop
- Check your database credentials in `.env`
- Ensure the database `agriflow_local` exists

### Port Already in Use
- Change the port in `server/index.ts` (line with `const PORT = 5000`)
- Or stop any application using port 5000

### File Upload Issues
- The `uploads` folder will be created automatically
- Make sure the application has write permissions in the project directory

## Production Deployment Notes

For production deployment:
1. Set `NODE_ENV=production` in your environment
2. Use a proper PostgreSQL database (not localhost)
3. Configure proper CORS settings
4. Set up SSL certificates
5. Use a process manager like PM2

## Features Included

✅ Multi-tenant service request management
✅ Technician assignment and tracking
✅ Parts inventory management
✅ Job card system
✅ WhatsApp integration (webhook ready)
✅ File uploads and photo documentation
✅ Customer and vehicle management
✅ Dashboard analytics

## Support

If you encounter any issues:
1. Check the console logs for error messages
2. Verify all prerequisites are installed
3. Make sure the database is running and accessible