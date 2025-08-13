// Local development configuration
module.exports = {
  database: {
    // Default local PostgreSQL configuration
    host: 'localhost',
    port: 5432,
    database: 'agriflow_local',
    // Users should update these in .env
    username: 'postgres', 
    password: 'password'
  },
  server: {
    port: process.env.PORT || 5000,
    host: '0.0.0.0', // Allow external connections for laptop access
    cors: {
      origin: ['http://localhost:5000', 'http://127.0.0.1:5000', 'http://0.0.0.0:5000'],
      credentials: true
    }
  },
  uploads: {
    directory: './uploads',
    maxFileSize: '10mb',
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'application/pdf']
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'local-development-secret-key',
    expiresIn: '7d'
  }
};