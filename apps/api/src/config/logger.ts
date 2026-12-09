
import pino from "pino";
import { env } from "./env.js";

// Create our centralized application logger
export const logger = pino({

    // Show detailed logs during development
    level: env.NODE_ENV === "development"
        ? "debug"
        : "info",

    // Identify the application generating the logs
    base: {
        service: "frontdesk-ai-api",
        environment: env.NODE_ENV
    },

    // Hide sensitive information from structured logs
    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "res.headers['set-cookie']",
            "password",
            "token",
            "accessToken",
            "refreshToken"
        ],
        censor: "[REDACTED]"
    },

    // Make development logs human-readable
    // Keep production logs in structured JSON format
    ...(env.NODE_ENV === "development"
        ? {
            transport: {
                target: "pino-pretty",
                options: {
                    colorize: true,
                    translateTime: "SYS:standard"
                }
            }
        }
        : {})
});
