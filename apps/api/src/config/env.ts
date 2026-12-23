
// Load environment variables from the .env file
import "dotenv/config";

// Import Zod for runtime validation
import { z } from "zod";

// Define the rules for our environment variables
const envSchema = z.object({
     
    REDIS_URL: z.url().refine(
    (value) =>
        value.startsWith("redis://") ||
        value.startsWith("rediss://"),
    {
        message: "Invalid Redis connection URL"
    }
),
    // Application environment
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    // Convert the port from string to number
    // and ensure it is a valid port number
    PORT: z.coerce
        .number()
        .int()
        .min(1)
        .max(65535)
        .default(5000),

    // Validate the frontend URL
    CLIENT_URL: z
        .url()
        .default("http://localhost:5173"),

    // Validate MongoDB connection string
MONGODB_URI: z.string().min(1).refine(
    (value) =>
        value.startsWith("mongodb://") ||
        value.startsWith("mongodb+srv://"),
    {
        message: "Invalid MongoDB connection URI"
    }
   )  ,
   JWT_ACCESS_SECRET: z.string()
    .regex(/^[a-fA-F0-9]{128}$/, {
        message: "JWT secret must contain 128 hexadecimal characters"
    }),

JWT_ACCESS_TTL_SECONDS: z.coerce.number()
    .int()
    .positive()
    .default(900),

REFRESH_TOKEN_TTL_SECONDS: z.coerce.number()
    .int()
    .positive()
    .default(604800)
});

// Validate the actual environment variables
const result = envSchema.safeParse(process.env);

// Stop the application if configuration is invalid
if (!result.success) {
    console.error(
        "Invalid environment configuration:",
        result.error.issues.map(({ path, message }) => ({
            path,
            message
        }))
    );

    process.exit(1);
}

// Export validated and type-safe configuration
export const env = result.data;
