
import helmet from "helmet";
import cors from "cors";
import { env } from "./env.js";

// Configure HTTP security headers
export const helmetMiddleware = helmet({

    // Enable HSTS only in production
    strictTransportSecurity:
        env.NODE_ENV === "production"
            ? {
                maxAge: 31536000
            }
            : false
});

// Configure Cross-Origin Resource Sharing
export const corsMiddleware = cors({

    // Allow our configured frontend origin
    origin: env.CLIENT_URL,

    // Allow credentialed browser requests
    credentials: true,

    // Allowed HTTP methods
    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],

    // Allowed request headers
    allowedHeaders: [
        "Content-Type",
        "Authorization"
    ],

    // Allow frontend JavaScript to read request IDs
    exposedHeaders: [
        "X-Request-Id"
    ],

    // Cache successful preflight permissions
    maxAge: 600
});
