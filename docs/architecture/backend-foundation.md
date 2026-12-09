# Backend Foundation

**Project:** FrontDesk AI  
**Component:** Core Business API  
**Version:** 0.1.0  
**Status:** In Development

## 1. Overview

The backend foundation provides the core infrastructure required to develop a scalable, maintainable and secure AI receptionist platform.

It establishes standardized application configuration, request processing, database connectivity, error handling, logging and automated testing.

## 2. Technology Stack

| Technology | Responsibility |
|---|---|
| Node.js | JavaScript runtime |
| TypeScript | Static type safety |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | Database object modeling |
| Zod | Environment validation |
| Pino | Structured logging |
| Helmet | HTTP security headers |
| CORS | Cross-origin configuration |
| Vitest | Automated testing |
| Supertest | HTTP integration testing |

## 3. Architectural Pattern

The backend follows a modular monolith architecture.

Business modules will be organized according to their responsibilities while sharing a common application infrastructure.

This approach reduces initial operational complexity while allowing individual modules to evolve independently.

## 4. Directory Structure

```text
apps/api/
├── src/
│   ├── config/
│   ├── middleware/
│   ├── modules/
│   │   └── health/
│   ├── utils/
│   ├── app.ts
│   └── server.ts
├── tests/
│   └── app.test.ts
├── .env.example
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## 5. Application Lifecycle

1. Load and validate environment variables.
2. Initialize the Express application.
3. Establish MongoDB connectivity.
4. Start the HTTP server.
5. Accept incoming requests.
6. Handle termination signals.
7. Close HTTP and database connections gracefully.

## 6. Request Lifecycle

```mermaid
flowchart TD
    A[Client Request] --> B[Request Logger]
    B --> C[Helmet]
    C --> D[CORS]
    D --> E[JSON Parser]
    E --> F[Application Router]
    F --> G[Successful Response]
    F --> H[Not Found Handler]
    H --> I[Centralized Error Handler]
    E -->|Parsing Error| I
    F -->|Application Error| I
    I --> J[Standardized Error Response]
```

## 7. Architectural Decisions

### 7.1 TypeScript

TypeScript provides static type checking, improves maintainability and reduces type-related programming errors.

### 7.2 Separation of Application and Server

The Express application is defined in `app.ts`, while server startup and database lifecycle management are handled in `server.ts`.

This separation enables HTTP integration testing without starting the production server or connecting to MongoDB.

### 7.3 Environment Validation

Zod validates required environment variables before application startup.

Invalid configuration prevents the application from starting.

### 7.4 Centralized Error Handling

Application errors are represented using a reusable `AppError` class.

Centralized middleware converts errors into consistent JSON responses without exposing internal error details to clients.

### 7.5 Structured Logging

Pino provides structured application and request logging.

Every incoming request receives a unique request identifier to support debugging and request correlation.

### 7.6 Database Connection Management

Mongoose manages MongoDB connectivity and connection pooling.

The HTTP server starts only after a successful database connection.

### 7.7 Health Monitoring

Liveness and readiness endpoints are maintained separately.

Liveness indicates whether the application can respond to requests.

Readiness currently checks the MongoDB connection state.

### 7.8 Graceful Shutdown

The application handles SIGINT and SIGTERM signals to stop accepting new connections and close database resources.

A shutdown timeout prevents indefinite termination.

### 7.9 Security Foundation

The initial security configuration includes:

- Helmet security headers
- Configured CORS origin
- JSON request body size limits
- Environment-based configuration
- Sensitive log field redaction
- Standardized error responses

These controls represent an initial security foundation rather than a complete security implementation.

## 8. Build Strategy

TypeScript source files are maintained inside `src/`.

Compiled JavaScript files are generated inside `dist/`.

Generated JavaScript must not be placed alongside TypeScript source files because stale artifacts can interfere with module resolution and automated testing.

## 9. Testing Strategy

Vitest and Supertest provide automated HTTP integration testing.

The initial test suite covers eight application behaviors, including health endpoints, error handling, request identifiers and security headers.

## 10. Known Limitations

- Authentication and authorization are pending.
- Tenant isolation is pending.
- Distributed rate limiting is pending.
- Redis integration is pending.
- Database readiness checks currently use connection state rather than an active database ping.
- CI/CD and distributed monitoring are pending.
- Production load and security testing have not yet been completed.

## 11. Conclusion

The backend foundation establishes the infrastructure upon which FrontDesk AI's authentication, business management, appointment scheduling and AI agent capabilities will be developed.