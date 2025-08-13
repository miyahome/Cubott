import Redis from 'ioredis';

// Create Redis connection pool
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  maxRetriesPerRequest: null, // Recommended for connection pooling
  enableReadyCheck: true,
});

// Handle connection errors
redis.on('error', (err: Error) => {
  console.error('Redis connection error:', err);
});

// Handle connection ready event
redis.on('ready', () => {
  console.log('Redis connection established');
});

// Graceful shutdown handling
process.on('SIGINT', () => redis.quit());
process.on('SIGTERM', () => redis.quit());

export default redis;