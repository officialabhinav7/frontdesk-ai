
import type { Server } from "node:http";
await connectDatabase();

await connectRedis();
// Load Express application after dependencies are ready
const { default: app } = await import("./app.js");

import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import {
    connectRedis,
    disconnectRedis
} from "./config/redis.js";

import {
    connectDatabase,
    disconnectDatabase
} from "./config/database.js";

// Store the HTTP server instance
let server: Server | undefined;

// Prevent shutdown from executing multiple times
let isShuttingDown = false;


// Gracefully stop the application
const shutdown = async (
    signal: string
): Promise<void> => {

    // Ignore repeated shutdown signals
    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    logger.info(
        { signal },
        "Graceful shutdown initiated"
    );

    // Force shutdown if cleanup takes too long
    const timeout = setTimeout(() => {

        logger.fatal("Shutdown timeout exceeded");

        process.exit(1);

    }, 15000);

    try {

        // Stop accepting new HTTP connections
        // Wait for ongoing HTTP requests to finish
        if (server) {

            await new Promise<void>((resolve, reject) => {

                server!.close((error) => {

                    if (error) {
                        reject(error);
                        return;
                    }

                    resolve();
                });
            });

            logger.info("HTTP server closed");
        }

        // Close MongoDB connections
       await disconnectRedis();

        await disconnectDatabase();

        logger.info("Graceful shutdown completed");

        // Cancel the forced shutdown timer
        clearTimeout(timeout);

        // Allow Node.js to exit naturally
        process.exitCode = 0;

    } catch (error) {

        logger.error(
            {
                errorType: error instanceof Error
                    ? error.name
                    : "UnknownError"
            },
            "Graceful shutdown failed"
        );

        clearTimeout(timeout);

        process.exit(1);
    }
};


// Start the application
const startServer = async (): Promise<void> => {

    try {

        // Connect to MongoDB first
        await connectDatabase();
         // Connect Redis
        await connectRedis();

        // Start accepting HTTP requests
        server = app.listen(env.PORT, () => {

            logger.info(
                { port: env.PORT },
                "FrontDesk AI API started successfully"
            );
        });

        // Handle HTTP server startup/runtime errors
        server.on("error", (error) => {

            logger.fatal(
                { errorType: error.name },
                "HTTP server error"
            );

            process.exit(1);
        });

        // Listen for operating system signals
        process.on("SIGINT", () => {
            void shutdown("SIGINT");
        });

        process.on("SIGTERM", () => {
            void shutdown("SIGTERM");
        });

    } catch (error) {

        logger.fatal(
            {
                errorType: error instanceof Error
                    ? error.name
                    : "UnknownError"
            },
            "Failed to start FrontDesk AI API"
        );

        process.exit(1);
    }
};

void startServer();
