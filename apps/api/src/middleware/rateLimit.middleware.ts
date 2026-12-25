import { rateLimit } from "express-rate-limit";

import { RedisStore } from "rate-limit-redis";

import { redisClient } from "../config/redis.js";

import { createHash } from "node:crypto";

import type { Request } from "express";


// Create reusable Redis-based rate limiter
const createRateLimiter = (
    prefix: string,
    windowMs: number,
    limit: number,
    keyGenerator?: (req: Request) => string
) => {

    return rateLimit({

        // Time window in milliseconds
        windowMs,

        // Maximum allowed requests
        limit,

        // Send standard rate limit headers
        standardHeaders: "draft-8",

        // Disable legacy rate limit headers
        legacyHeaders: false,

        // Reject requests if Redis store fails
        passOnStoreError: false,

        // Use custom identifier when provided
        ...(keyGenerator ? { keyGenerator } : {}),

        // Store request counters in Redis
        store: new RedisStore({

            prefix: `rate-limit:${prefix}:`,

            sendCommand: async (...args: string[]) => {

                // Ensure Redis connection is ready
                if (!redisClient.isReady) {

                    throw new Error("Redis is not ready");

                }

                return redisClient.sendCommand(args);

            }

        }),

        // Response when request limit is exceeded
        handler: (_req, res) => {

            res.status(429).json({

                success: false,

                message: "Too many requests. Please try again later.",

                code: "RATE_LIMIT_EXCEEDED"

            });

        }

    });

};


// General API rate limiter
export const globalRateLimiter = createRateLimiter(
    "global",
    60 * 1000,
    100
);


// Registration rate limiter
export const registerRateLimiter = createRateLimiter(
    "register",
    15 * 60 * 1000,
    5
);


// IP-based login rate limiter
export const loginRateLimiter = createRateLimiter(
    "login",
    15 * 60 * 1000,
    10
);


// Refresh token rate limiter
export const refreshRateLimiter = createRateLimiter(
    "refresh",
    60 * 1000,
    30
);


// Logout rate limiter
export const logoutRateLimiter = createRateLimiter(
    "logout",
    60 * 1000,
    20
);


// Account-based login rate limiter
export const accountLoginRateLimiter = createRateLimiter(

    "login-account",

    15 * 60 * 1000,

    5,

    (req) => {

        // Email is already validated by Zod
        const email: string = req.body.email;

        // Generate a consistent email identifier
        const emailHash = createHash("sha256")
            .update(email.trim().toLowerCase())
            .digest("hex");

        return emailHash;

    }

);