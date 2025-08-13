# AgriFlow - Run on Your Laptop

## Super Simple Setup (3 steps!)

### Windows Users
1. **Install Prerequisites**: Download and install [Node.js](https://nodejs.org/) and [PostgreSQL](https://www.postgresql.org/downloads/)
2. **Create Database**: In PostgreSQL, create a database named `agriflow_local`
3. **Double-click**: `start-local.bat` (handles everything else automatically)
4. **Done!** Open http://localhost:5000

### Mac/Linux Users  
1. **Install Prerequisites**: Download and install [Node.js](https://nodejs.org/) and [PostgreSQL](https://www.postgresql.org/downloads/)
2. **Create Database**: In PostgreSQL, create a database named `agriflow_local`  
3. **Run**: `chmod +x start-local.sh && ./start-local.sh`
4. **Done!** Open http://localhost:5000

## What Gets Set Up Automatically

✅ **Environment Configuration** - Creates `.env` with local settings  
✅ **Database Setup** - Creates `agriflow_local` database structure  
✅ **Sample Data** - Adds test customers, vehicles, and users  
✅ **File Uploads** - Creates `uploads` folder for photos  
✅ **Dependencies** - Installs all required packages  

## Default Login Accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@example.com | admin123 |
| **Supervisor** | supervisor@example.com | supervisor123 |
| **Technician** | tech1@example.com | tech123 |

## Key Features Available

🔧 **Service Request Management**  
📋 **Job Card System**  
👥 **Multi-Technician Assignment**  
📦 **Parts Inventory Tracking**  
📸 **Photo Documentation**  
📱 **WhatsApp Integration (webhook ready)**  
📊 **Dashboard Analytics**  
🔐 **Role-Based Access Control**  

## Folder Structure After Setup

```
agriflow/
├── client/           # Frontend React app
├── server/           # Backend Express API  
├── shared/           # Shared TypeScript types
├── uploads/          # File uploads (created automatically)
├── .env              # Local configuration (created automatically)
├── start-local.bat   # Windows startup script
├── start-local.sh    # Mac/Linux startup script
└── setup-local.js    # Automated setup script
```

## Troubleshooting

**Authentication/Login Issues ("Invalid token" errors)?**
1. Open your browser to `http://localhost:5000`
2. Press F12 to open Developer Tools
3. Go to "Application" or "Storage" tab
4. Find "Local Storage" → `http://localhost:5000`
5. Delete the "token" entry or clear all local storage
6. Refresh the page and login with: admin / admin123

**Or use browser console (F12 → Console):**
```javascript
localStorage.clear(); location.reload();
```

**Database Connection Error?**
- Make sure PostgreSQL is running
- Check username/password in `.env` file
- Default: `postgres` user with `password` password

**Port 5000 Already in Use?**
- Edit `.env` file and change `PORT=5000` to another port
- Or stop the application using port 5000

**Node.js Not Found?**
- Download and install from https://nodejs.org/
- Restart your terminal/command prompt

## Next Steps

1. **Customize** - Update company branding and settings
2. **Add Data** - Import your customers and vehicle data  
3. **Configure** - Set up WhatsApp webhook for customer requests
4. **Deploy** - Move to production server when ready

## Production Deployment

For production deployment:
- Use a production PostgreSQL database
- Set `NODE_ENV=production` 
- Configure SSL certificates
- Set up proper domain/hosting
- Enable WhatsApp webhook integration

---
**Need help?** Check the console output for detailed error messages.