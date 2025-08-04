import { Router } from 'express';
import { Database } from '../database';
import { redis } from '../utils/redis';

const router = Router();

router.get('/health', async (req, res) => {
  try {
    // Test database connection
    await Database.database.authenticate();

    // Test Redis connection
    await redis.ping();

    res.status(200).json({
      success: true,
      message: 'All services are healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        redis: 'connected',
        server: 'running'
      }
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Service health check failed',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router; 