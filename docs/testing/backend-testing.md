# Backend Testing Strategy

**Project:** FrontDesk AI  
**Component:** Core Business API  
**Version:** 0.1.0

## 1. Objective

The automated testing infrastructure is designed to identify application defects, prevent regressions and verify expected API behavior before deployment.

## 2. Testing Technologies

| Technology | Purpose |
|---|---|
| Vitest | Test execution and assertions |
| Supertest | HTTP integration testing |
| TypeScript | Static type checking |

## 3. Testing Architecture

The Express application is separated from the HTTP server initialization.

Supertest imports the Express application directly from app.ts, allowing HTTP requests to be tested without manually starting the server.

```mermaid
flowchart TD
    A[Vitest] --> B[Supertest]
    B --> C[Express Application]
    C --> D[Middleware]
    D --> E[Application Routes]
    E --> F[HTTP Response]
    F --> G[Test Assertions]
    G --> H[Test Result]
```

## 4. Implemented Test Cases

| Test ID | Test Case | Expected Result |
|---|---|---|
| TC-001 | Welcome endpoint | HTTP 200 |
| TC-002 | Application liveness | HTTP 200 |
| TC-003 | Disconnected database readiness | HTTP 503 |
| TC-004 | Unknown endpoint | HTTP 404 and ROUTE_NOT_FOUND |
| TC-005 | Request identification | X-Request-Id header exists |
| TC-006 | Security headers | Expected Helmet headers |
| TC-007 | CORS configuration | Configured origin allowed |
| TC-008 | Malformed JSON | HTTP 400 and INVALID_JSON |

## 5. Test Execution

Navigate to the API directory:

```bash
cd apps/api
```

Run static type checking:

```bash
npm run typecheck
```

Build the application:

```bash
npm run build
```

Execute all automated tests:

```bash
npm test
```

Execute tests in watch mode:

```bash
npm run test:watch
```

## 6. Test Environment

The test environment uses dedicated configuration through vitest.config.ts.

The application tests do not establish a MongoDB connection. Therefore, the readiness endpoint is expected to return HTTP 503 during these tests.

Production database credentials are not required for the current test suite.

## 7. Engineering Issue: Stale JavaScript Artifacts

### Problem

Seven of the eight initial application tests failed despite successful TypeScript compilation.

### Investigation

The source directory contained both TypeScript source files and previously generated JavaScript files.

The duplicate app.js file was identified as the likely cause of incorrect module resolution.

### Corrective Action

- Removed obsolete generated JavaScript files from src/.
- Configured TypeScript output to use dist/.
- Rebuilt the application.
- Re-executed automated tests.

### Preventive Measures

- Maintain separation between source and compiled files.
- Exclude generated build artifacts from Git.
- Execute automated tests before merging changes.
- Verify that compilation does not generate JavaScript inside src/.

## 8. Acceptance Criteria

- TypeScript type checking succeeds.
- Application compilation succeeds.
- All eight automated tests pass.
- No obsolete compiled JavaScript exists inside src/.
- No production credentials are required for application tests.

## 9. Future Testing Strategy

The following testing capabilities are planned:

- Unit testing
- Database integration testing
- Authentication testing
- Authorization testing
- Multi-tenant isolation testing
- End-to-end testing using Playwright
- Performance and load testing using k6
- AI agent evaluation
- Security testing
- Automated CI/CD quality checks

## 10. Current Limitations

The initial test suite validates foundational HTTP behavior. It does not yet establish complete production readiness, database reliability, security, scalability or AI accuracy.