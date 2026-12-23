import { defineConfig } from "vitest/config";

export default defineConfig({

    test: {

        environment: "node",

        include: ["tests/**/*.test.ts"],

        env: {

            NODE_ENV: "test",

            PORT: "5000",

            CLIENT_URL: "http://localhost:5173",

            MONGODB_URI:
                "mongodb://127.0.0.1:27017/frontdesk_test",

            // Test-only JWT secret
            JWT_ACCESS_SECRET: "a".repeat(128),

            JWT_ACCESS_TTL_SECONDS: "900",

            REFRESH_TOKEN_TTL_SECONDS: "604800",

            REDIS_URL: "redis://127.0.0.1:6380",
        }
    }
});