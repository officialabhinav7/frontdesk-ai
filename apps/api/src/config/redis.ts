import { createClient } from "redis";

import { env } from "./env.js";

import { logger } from "./logger.js";


// Create a reusable Redis client
export const redisClient = createClient({

    url: env.REDIS_URL,

    // Reject commands when Redis is offline
    disableOfflineQueue: true,

    socket: {

        // Connection timeout
        connectTimeout: 5000,

        // Reconnection strategy
        reconnectStrategy: (retries) => {

            const delay = Math.min(
                100 * 2 ** Math.min(retries, 10),
                3000
            );

            const jitter = Math.floor(
                Math.random() * 100
            );

            return delay + jitter;

        }

    }

});


// Handle Redis errors
redisClient.on("error", (error) => {

    logger.error(
        {
            errorType: error.name
        },
        "Redis client error"
    );

});


// Redis is ready to accept commands
redisClient.on("ready", () => {

    logger.info("Redis client ready");

});


// Redis is attempting to reconnect
redisClient.on("reconnecting", () => {

    logger.warn("Redis client reconnecting");

});


// Connect Redis during application startup
export const connectRedis = async (): Promise<void> => {

    if (redisClient.isReady) {
        return;
    }

    if (redisClient.isOpen) {
        throw new Error("Redis connection already in progress");
    }

    // Maximum startup connection budget
    const timeout = setTimeout(() => {

        if (redisClient.isOpen) {
            redisClient.destroy();
        }

    }, 20000);

    try {

        await redisClient.connect();

        await redisClient.ping();

        logger.info("Redis connected successfully");

    } finally {

        clearTimeout(timeout);

    }

};


// Disconnect Redis during graceful shutdown
export const disconnectRedis = async (): Promise<void> => {

    if (redisClient.isOpen) {

        if (redisClient.isReady) {

            await redisClient.close();

        } else {

            redisClient.destroy();

        }

    }

    logger.info("Redis client closed");

};