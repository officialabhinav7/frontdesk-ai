import mongoose from "mongoose";
import { Router } from "express";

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

    // Mongoose readyState 1 means connected
    const isDatabaseConnected =
        mongoose.connection.readyState === 1;

    // Return 503 if the database is unavailable
    if (!isDatabaseConnected) {

        res.status(503).json({
            success: false,
            status: "not_ready",
            database: "disconnected"
        });

        return;
    }

    // Application is ready to receive traffic
    res.status(200).json({
        success: true,
        status: "ready",
        database: "connected"
    });
});


// Export the router
export default router;
