#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚜 AgriFlow Local Setup Starting...\n');

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion < 18) {
  console.error('❌ Node.js 18+ required. Current version:', nodeVersion);
  process.exit(1);
}
console.log('✅ Node.js version:', nodeVersion);

// Create .env file if it doesn't exist
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file...');
  const envContent = `# AgriFlow Local Development Environment
DATABASE_URL=postgresql://postgres:password@localhost:5432/agriflow_local
NODE_ENV=development
PORT=3003
VITE_API_BASE_URL=http://localhost:3003
SESSION_SECRET=local-development-secret-key-change-in-production
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created');
  console.log('⚠️  Please update DATABASE_URL with your PostgreSQL credentials');
} else {
  console.log('✅ .env file exists');
}

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✅ uploads/ directory created');
} else {
  console.log('✅ uploads/ directory exists');
}

// Install dependencies if needed
const nodeModulesPath = path.join(__dirname, 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed');
  } catch (error) {
    console.error('❌ Failed to install dependencies:', error.message);
    process.exit(1);
  }
} else {
  console.log('✅ Dependencies already installed');
}

// Check if PostgreSQL is needed
console.log('\n🐘 PostgreSQL Setup:');
console.log('1. Make sure PostgreSQL is installed and running');
console.log('2. Create database: createdb agriflow_local');
console.log('3. Update DATABASE_URL in .env with your credentials');

console.log('\n🚀 To start the application:');
console.log('1. npm run db:push    (setup database schema)');
console.log('2. npm run seed       (add sample data)');
console.log('3. npm run dev        (start application)');

console.log('\n🌐 Application will be available at:');
console.log('   http://localhost:3003');
console.log('\n✨ Setup complete! Follow the steps above to start.');