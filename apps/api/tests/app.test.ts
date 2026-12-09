
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("FrontDesk AI API", () => {

    // Test 1: Welcome endpoint
    it("should return the welcome response", async () => {
        const response = await request(app).get("/");

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
    });

    // Test 2: Liveness check
    it("should return application liveness", async () => {
        const response = await request(app)
            .get("/health/live");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("alive");
    });

    // Test 3: Database readiness
    it("should return 503 when database is disconnected", async () => {
        const response = await request(app)
            .get("/health/ready");

        expect(response.status).toBe(503);
        expect(response.body.status).toBe("not_ready");
    });

    // Test 4: Invalid route
    it("should return 404 for unknown routes", async () => {
        const response = await request(app)
            .get("/unknown-route");

        expect(response.status).toBe(404);
        expect(response.body.code).toBe("ROUTE_NOT_FOUND");
    });

    // Test 5: Request ID
    it("should generate a request ID", async () => {
        const response = await request(app).get("/");

        expect(response.headers["x-request-id"])
            .toBeDefined();
    });

    // Test 6: Helmet security
    it("should return security headers", async () => {
        const response = await request(app).get("/");

        expect(response.headers["x-content-type-options"])
            .toBe("nosniff");

        expect(response.headers["x-powered-by"])
            .toBeUndefined();
    });

    // Test 7: CORS
    it("should allow the configured frontend origin", async () => {
        const response = await request(app)
            .get("/")
            .set("Origin", "http://localhost:5173");

        expect(response.headers["access-control-allow-origin"])
            .toBe("http://localhost:5173");
    });

    // Test 8: Invalid JSON
    it("should reject malformed JSON", async () => {
        const response = await request(app)
            .post("/")
            .set("Content-Type", "application/json")
            .send('{"invalid":}');

        expect(response.status).toBe(400);
        expect(response.body.code).toBe("INVALID_JSON");
    });
});
