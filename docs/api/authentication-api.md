# Authentication API

## Base URL

http://localhost:5000/api/v1/auth

## 1. Register User

Method: POST

Endpoint: /register

### Request Body

```json
{
    "name": "Example User",
    "email": "user@example.com",
    "password": "ExamplePassword123!"
}
```

### Successful Response

Status: 201 Created

```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "id": "example-user-id",
        "name": "Example User",
        "email": "user@example.com",
        "status": "active",
        "emailVerifiedAt": null,
        "createdAt": "2026-12-23T00:00:00.000Z"
    }
}
```

## 2. Login User

Method: POST

Endpoint: /login

### Request Body

```json
{
    "email": "user@example.com",
    "password": "ExamplePassword123!"
}
```

### Successful Response

Status: 200 OK

```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "accessToken": "<access-token>",
        "sessionId": "<session-id>",
        "expiresAt": 1798588800000,
        "user": {
            "id": "<user-id>",
            "name": "Example User",
            "email": "user@example.com",
            "status": "active",
            "emailVerifiedAt": null,
            "createdAt": "2026-12-23T00:00:00.000Z"
        }
    }
}
```

The refresh token is returned through an HttpOnly
cookie rather than the JSON response.

## 3. Refresh Authentication

Method: POST

Endpoint: /refresh

### Requirements

- Valid refresh token cookie
- Trusted Origin header
- Active user account
- Existing Redis session

### Successful Response

Status: 200 OK

```json
{
    "success": true,
    "message": "Token refreshed successfully",
    "data": {
        "accessToken": "<new-access-token>",
        "sessionId": "<existing-session-id>",
        "expiresAt": 1798588800000
    }
}
```

A successful refresh replaces the existing refresh
cookie and preserves the original session expiration.

## 4. Logout

Method: POST

Endpoint: /logout

### Requirements

- Trusted Origin header
- Refresh cookie for revoking an active session

### Successful Response

Status: 200 OK

```json
{
    "success": true,
    "message": "Logout successful"
}
```

Logout revokes the authenticated Redis session
and clears the refresh cookie.

Requests without an existing session can also
return a successful logout response.

## 5. Error Responses

| Status | Error Code |
|---|---|
| 400 | VALIDATION_ERROR |
| 401 | INVALID_CREDENTIALS |
| 401 | INVALID_REFRESH_TOKEN |
| 401 | REFRESH_TOKEN_REQUIRED |
| 401 | SESSION_INVALID |
| 401 | SESSION_EXPIRED |
| 401/403 | ACCOUNT_INACTIVE |
| 403 | INVALID_ORIGIN |
| 409 | REGISTRATION_CONFLICT |
| 409 | REFRESH_TOKEN_REUSED |
| 500 | INTERNAL_SERVER_ERROR |

## 6. Cookie Configuration

| Property | Value |
|---|---|
| Name | refreshToken |
| HttpOnly | true |
| Secure | true in production |
| SameSite | strict |
| Path | /api/v1/auth |
| Lifetime | Remaining session lifetime |

## 7. Verification Status

The endpoints are implemented.

TypeScript compilation has been checked.

Complete runtime integration and security testing
are pending.

All request and response values shown in this
document are illustrative examples.

## Get Current User

GET /api/v1/auth/me

### Authentication

Authorization: Bearer ACCESS_TOKEN

### Success Response

HTTP 200

{
    "success": true,
    "message": "User retrieved successfully",
    "data": {
        "user": {
            "id": "USER_ID",
            "name": "Example User",
            "email": "user@example.com",
            "status": "active",
            "emailVerifiedAt": null,
            "createdAt": "ISO_DATE"
        }
    }
}

### Possible Errors

| Status | Error Code |
|---|---|
| 401 | ACCESS_TOKEN_REQUIRED |
| 401 | INVALID_AUTHORIZATION_HEADER |
| 401 | INVALID_ACCESS_TOKEN |
| 401 | SESSION_INVALID |
| 401 | SESSION_USER_MISMATCH |
| 401 | USER_NOT_FOUND |
| 403 | ACCOUNT_INACTIVE |
| 429 | RATE_LIMIT_EXCEEDED |

The response contains only explicitly selected
public account fields.

Authentication responses must not expose password
hashes or refresh token secrets.

Runtime verification is pending.

