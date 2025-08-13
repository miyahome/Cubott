// Local development and deployment scripts
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('✓ Created uploads directory');
}

// Check if .env exists, if not create from example
const envFile = path.join(__dirname, '.env');
const envExample = path.join(__dirname, '.env.example');

if (!fs.existsSync(envFile) && fs.existsSync(envExample)) {
  fs.copyFileSync(envExample, envFile);
  console.log('✓ Created .env file from .env.example');
  console.log('⚠️  Please update .env with your local database credentials');
}

console.log('✓ Local setup checks completed');