
import { randomUUID } from "node:crypto";
import {pinoHttp} from "pino-http";
import { logger } from "../config/logger.js";

// Middleware to automatically log HTTP requests
export const requestLogger = pinoHttp({

    // Use our centralized logger
    logger,

    // Generate a unique ID for every incoming request
    genReqId: (_req, res) => {

        const requestId = randomUUID();

        // Return the request ID to the client
        res.setHeader("X-Request-Id", requestId);

        return requestId;
    },

    // Select log level based on HTTP response status
    customLogLevel: (_req, res, err) => {

        if (err || res.statusCode >= 500) {
            return "error";
        }

        if (res.statusCode >= 400) {
            return "warn";
        }

        return "info";
    },

    // Log only selected request information
    serializers: {
        req(req) {
            return {
                id: req.id,
                method: req.method,

                // Avoid logging query parameters
                url: req.url?.split("?")[0]
            };
        },

        res(res) {
            return {
                statusCode: res.statusCode
            };
        }
    }
});
