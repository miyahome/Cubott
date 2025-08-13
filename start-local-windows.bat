@echo off
echo Starting AgriFlow Local Development Server...
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

:: Run setup
echo Running local setup...
node setup-local.js

:: Check if .env exists and has been configured
if not exist .env (
    echo ERROR: .env file not found
    echo Please run setup-local.js first
    pause
    exit /b 1
)

:: Initialize database (with error handling)
echo.
echo Setting up database...
call npx drizzle-kit push
if errorlevel 1 (
    echo.
    echo WARNING: Database setup failed. Please check:
    echo 1. PostgreSQL is running
    echo 2. Database 'agriflow_local' exists
    echo 3. Database credentials in .env are correct
    echo.
    echo Press any key to continue anyway or Ctrl+C to exit...
    pause >nul
)

:: Create system admin
echo.
echo Creating system admin user...
call npx tsx server/create-system-admin.ts
if errorlevel 1 (
    echo WARNING: System admin creation failed - continuing anyway...
)

:: Seed database with sample data
echo.
echo Adding sample data...
call npx tsx server/seed.ts
if errorlevel 1 (
    echo WARNING: Sample data setup failed - continuing anyway...
)

:: Start the application
echo.
echo Starting the application...
echo The app will be available at: http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

:: Set environment variable for Windows and start the server
set NODE_ENV=development
call npx tsx server/index.ts

pause