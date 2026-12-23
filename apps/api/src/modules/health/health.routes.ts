import mongoose from "mongoose";
import { Router } from "express";
import {
    redisClient
} from "../../config/redis.js";

// Create a separate router for health endpoints
const router = Router();

// Liveness check
// Determines whether our application is responding
router.get("/live", (_req, res) => {

    res.status(200).json({
        success: true,
        status: "alive",

        // Current server timestamp
        timestamp: new Date().toISOString(),

        // Application running time in seconds
        uptime: Math.floor(process.uptime())
    });
});

// Readiness check
// Database and Redis checks will be added later

// Check whether the application is ready
router.get("/ready", (_req, res) => {

    // Check MongoDB
    const isDatabaseConnected =
        mongoose.connection.readyState === 1;


    // Check Redis
    const isRedisConnected =
        redisClient.isReady;


    // Both dependencies must be ready
    const isReady =
        isDatabaseConnected && isRedisConnected;


    res.status(isReady ? 200 : 503).json({

        success: isReady,

        status: isReady
            ? "ready"
            : "not_ready",

        database: isDatabaseConnected
            ? "connected"
            : "disconnected",

        redis: isRedisConnected
            ? "connected"
            : "disconnected"

    });

});


// Export the router
export default router;
