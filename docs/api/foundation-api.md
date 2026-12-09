# Foundation API Documentation

**Project:** FrontDesk AI  
**API Version:** 0.1.0  
**Status:** In Development

## 1. Base URL

Local development:

```text
http://localhost:5000
```

The port is configurable through the PORT environment variable.

## 2. API Endpoints

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | / | Welcome endpoint | Not required |
| GET | /health/live | Application liveness | Not required |
| GET | /health/ready | Application readiness | Not required |

## 3. Welcome Endpoint

**Method:** GET  
**Endpoint:** /

Returns basic information about the API.

**Status:** 200 OK

```json
{
    "success": true,
    "message": "Welcome to FrontDesk AI API",
    "version": "0.1.0"
}
```

## 4. Liveness Endpoint

**Method:** GET  
**Endpoint:** /health/live

Determines whether the application is running and responding to HTTP requests.

**Status:** 200 OK

```json
{
    "success": true,
    "status": "alive",
    "timestamp": "2026-12-09T12:00:00.000Z",
    "uptime": 120
}
```

The timestamp and uptime values are illustrative. Uptime is measured in seconds.

## 5. Readiness Endpoint

**Method:** GET  
**Endpoint:** /health/ready

Determines whether the application is ready to serve requests based on the current MongoDB connection state.

### Database Connected

**Status:** 200 OK

```json
{
    "success": true,
    "status": "ready",
    "database": "connected"
}
```

### Database Disconnected

**Status:** 503 Service Unavailable

```json
{
    "success": false,
    "status": "not_ready",
    "database": "disconnected"
}
```

## 6. Standard Error Response

Application errors follow a consistent JSON structure.

```json
{
    "success": false,
    "message": "Requested endpoint not found",
    "code": "ROUTE_NOT_FOUND"
}
```

## 7. Error Codes

| HTTP Status | Error Code | Description |
|---|---|---|
| 400 | INVALID_JSON | Malformed JSON request body |
| 404 | ROUTE_NOT_FOUND | Requested endpoint does not exist |
| 413 | PAYLOAD_TOO_LARGE | Request body exceeds the configured limit |
| 500 | INTERNAL_SERVER_ERROR | Unexpected application error |

## 8. Request Identification

Every request receives a unique request identifier.

Example response header:

```text
X-Request-Id: 550e8400-e29b-41d4-a716-446655440000
```

Request identifiers enable log correlation and troubleshooting.

## 9. Security Configuration

- Helmet HTTP security headers.
- Configurable CORS origin.
- Maximum JSON request body size of 1 MB.
- Internal error details are not intentionally exposed to clients.
- Sensitive configuration is stored in environment variables.

## 10. Future API Modules

- Authentication
- Organization management
- Employee management
- Customer management
- Appointment scheduling
- Visitor management
- AI agent orchestration
- Notifications
- Billing
- Analytics

These modules are planned and are not currently implemented.