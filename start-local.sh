#!/bin/bash

echo "🚀 Starting AgriFlow Local Development Server..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ ERROR: Node.js is not installed or not in PATH"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Run setup
echo "📋 Running local setup..."
node setup-local.js

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ ERROR: .env file not found"
    echo "Please run: node setup-local.js"
    exit 1
fi

# Initialize database (with error handling)
echo ""
echo "🗄️  Setting up database..."
if npm run db:push; then
    echo "✅ Database structure created successfully"
else
    echo "⚠️  WARNING: Database setup failed. Please check:"
    echo "   1. PostgreSQL is running"
    echo "   2. Database 'agriflow_local' exists"
    echo "   3. Database credentials in .env are correct"
    echo ""
    read -p "Press Enter to continue anyway or Ctrl+C to exit..."
fi

# Seed database with sample data
echo ""
echo "🌱 Adding sample data..."
if npm run seed; then
    echo "✅ Sample data added successfully"
else
    echo "⚠️  WARNING: Sample data setup failed - continuing anyway..."
fi

# Start the application
echo ""
echo "🎯 Starting the application..."
echo "🌐 The app will be available at: http://localhost:5000"
echo "Press Ctrl+C to stop the server"
echo ""
npm run dev