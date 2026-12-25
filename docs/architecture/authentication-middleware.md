# Authentication Middleware Architecture

## Overview

FrontDesk AI uses JWT access tokens combined with
server-side Redis sessions and MongoDB account verification.

## Authentication Flow

1. Extract the Bearer token from the Authorization header.
2. Verify the JWT signature and expiration.
3. Extract the user ID and session ID.
4. Retrieve the corresponding Redis session.
5. Verify session ownership.
6. Retrieve the user from MongoDB.
7. Verify that the account is active.
8. Attach authentication context to the Express request.
9. Continue to the protected controller.

## Architecture Diagram

```mermaid
flowchart TD
    A[Incoming Request] --> B[Extract Bearer Token]
    B --> C[Verify JWT]
    C --> D[Verify Redis Session]
    D --> E[Verify Session Ownership]
    E --> F[Verify MongoDB Account]
    F --> G[Attach Authentication Context]
    G --> H[Protected Controller]
```

## Authentication Context

The middleware attaches the following information
to the Express request:

- userId
- sessionId

Controllers retrieve this information through
the getAuthContext utility.

## Session Revocation

Protected requests require an existing Redis session.

Deleting a session prevents subsequent protected
requests from using that session, even if the
access token has not expired.

## Current Limitations

- Each protected request performs Redis and MongoDB reads.
- Tenant-level authorization is not implemented yet.
- Runtime integration tests are pending.
- Requests already in progress may complete after revocation.
