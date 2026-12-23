# Session Management Architecture

## 1. Overview

FrontDesk AI implements a Redis-backed authentication
session management system using short-lived JWT access
tokens and rotating opaque refresh tokens.

The architecture supports independent sessions across
multiple devices.

## 2. Technology Stack

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- Redis
- Docker
- JSON Web Tokens
- Node.js Crypto
- Zod

## 3. Token Configuration

| Property | Configuration |
|---|---|
| Access token | JWT |
| Signing algorithm | HS256 |
| Access token lifetime | Up to 15 minutes |
| Refresh token | Opaque random token |
| Session lifetime | 7 days |
| Expiration policy | Absolute expiration |
| Refresh token hashing | SHA-256 |
| Refresh token rotation | Every successful refresh |

## 4. Session Architecture

```mermaid
flowchart TD
    A[Client] --> B[Express Router]
    B --> C[Authentication Controller]
    C --> D[Authentication Service]
    D --> E[Session Service]
    E --> F[Session Repository]
    F --> G[(Redis)]
    D --> H[User Repository]
    E --> H
    H --> I[(MongoDB)]
```

## 5. Redis Data Structures

### Session Record

Key: session:{sessionId}

Type: String containing JSON

Properties:

- sessionId
- userId
- refreshTokenHash
- createdAt
- expiresAt
- lastUsedAt
- rotationCounter

### User Session Index

Key: user:sessions:{userId}

Type: Sorted Set

Member: Session ID

Score: Session expiration timestamp

### Used Refresh Token History

Key: session:used:{sessionId}

Type: Set

Stores hashes of previously rotated refresh tokens.

The history expires at the original session expiration.

## 6. Login Flow

1. Validate login credentials.
2. Retrieve user from MongoDB.
3. Verify password using Argon2id.
4. Verify account status.
5. Generate unique session ID.
6. Generate opaque refresh token.
7. Hash refresh token using SHA-256.
8. Generate JWT access token.
9. Persist session in Redis.
10. Return access token in JSON response.
11. Store refresh token in HttpOnly cookie.

## 7. Refresh Token Rotation

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant M as MongoDB
    participant R as Redis

    C->>A: POST /auth/refresh with cookie
    A->>R: Retrieve session
    A->>M: Verify account status
    A->>A: Generate replacement tokens
    A->>R: Atomic compare and rotate
    R-->>A: Rotation result
    A-->>C: New access token and refresh cookie
```

Redis Lua scripts perform atomic token comparison
and replacement.

The session ID and original expiration remain unchanged.

Previously used tokens are rejected with HTTP 409.

## 8. Logout Flow

1. Extract refresh token from cookie.
2. Parse session identifier.
3. Retrieve session from Redis.
4. Hash incoming refresh token.
5. Verify current token hash atomically.
6. Delete session record.
7. Delete used-token history.
8. Remove session from user session index.
9. Clear refresh cookie.
10. Return logout response.

## 9. Multiple Device Sessions

Each successful login creates an independent session.

Revoking one session does not revoke other sessions
belonging to the same user.

## 10. Implementation Status

- Redis integration: Implemented
- Session creation: Implemented
- Refresh token rotation: Implemented
- Session revocation: Implemented
- Immediate access token revocation: Pending
- Logout from all devices: Pending
- Runtime integration testing: Pending

The implementation is under active development
and is not yet production-ready.
