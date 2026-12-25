
import express from "express";

// Environment configuration
import { globalRateLimiter } from "./middleware/rateLimit.middleware.js";

// Custom error class
import cookieParser from "cookie-parser";

// Logging middleware
import { requestLogger } from "./middleware/requestLogger.middleware.js";

// Security middleware
import {
    helmetMiddleware,
    corsMiddleware
} from "./config/security.js";

// Error handling middleware
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/notFound.middleware.js";

// Health routes
import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";

// Initialize Express application
const app = express();


// ================================
// GLOBAL MIDDLEWARE
// ================================

// 1. Generate request ID and track requests
app.use(requestLogger);

// 2. Apply security headers
app.use(helmetMiddleware);

// 3. Configure CORS
app.use(corsMiddleware);

// 4. Parse JSON request bodies
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
// ================================
// APPLICATION ROUTES
// ================================

// Welcome endpoint
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to FrontDesk AI API",
        version: "0.1.0"
    });
});

// Register health module
app.use("/health", healthRoutes);
// Global rate limiting
app.use("/api/v1", globalRateLimiter);
app.use("/api/v1/auth", authRoutes);
// ================================
// DEVELOPMENT TEST ROUTES
// ================================




// ================================
// CENTRALIZED ERROR HANDLING
// ================================

// Handle nonexistent routes
app.use(notFoundHandler);

// Handle application errors
app.use(errorHandler);


// Export Express application
export default app;
