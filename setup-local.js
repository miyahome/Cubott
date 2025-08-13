#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 AgriFlow Local Setup Starting...\n');

// Step 1: Check Node.js version
const nodeVersion = process.version;
console.log(`✓ Node.js version: ${nodeVersion}`);

// Step 2: Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✓ Created uploads directory');
} else {
  console.log('✓ Uploads directory exists');
}

// Step 3: Check if .env exists, if not create from example
const envFile = path.join(__dirname, '.env');
const envExample = path.join(__dirname, '.env.example');

if (!fs.existsSync(envFile)) {
  if (fs.existsSync(envExample)) {
    fs.copyFileSync(envExample, envFile);
    console.log('✓ Created .env file from .env.example');
    console.log('⚠️  IMPORTANT: Please update .env with your local database credentials');
  } else {
    // Create basic .env file
    const envContent = `# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/agriflow_local

# Application Environment
NODE_ENV=development

# Authentication
JWT_SECRET=local-jwt-secret-key-change-this-for-production

# File Upload Configuration
UPLOAD_DIR=./uploads

# Server Configuration
PORT=5000
`;
    fs.writeFileSync(envFile, envContent);
    console.log('✓ Created basic .env file');
  }
} else {
  console.log('✓ .env file exists');
}

// Step 4: Install dependencies (if node_modules doesn't exist)
if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✓ Dependencies installed');
  } catch (error) {
    console.log('❌ Failed to install dependencies');
    console.log('Please run: npm install');
  }
} else {
  console.log('✓ Dependencies already installed');
}

console.log('\n🎉 Local setup completed!\n');
console.log('Next steps:');
console.log('1. Make sure PostgreSQL is running on your laptop');
console.log('2. Create a database named "agriflow_local"');
console.log('3. Update .env with your database credentials');
console.log('4. Run: npm run db:push');
console.log('5. Run: npm run seed');
console.log('6. Run: npm run dev');
console.log('\nThe app will be available at: http://localhost:5000');