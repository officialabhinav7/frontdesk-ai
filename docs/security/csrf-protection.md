# CSRF Protection

## Overview

Cross-Site Request Forgery protection prevents
untrusted websites from triggering unwanted
authenticated browser requests.

## Implemented Security Layers

- HttpOnly refresh token cookies
- SameSite Strict cookie policy
- Secure cookies in production
- Trusted Origin verification
- Restricted CORS configuration

## Protected Authentication Endpoints

- POST /api/v1/auth/register
- POST /api/v1/auth/login
- POST /api/v1/auth/refresh
- POST /api/v1/auth/logout

## Trusted Origin

The trusted frontend origin is derived from
the CLIENT_URL environment variable.

Requests with missing or untrusted Origin
headers are rejected.

## Error Response

- HTTP status: 403
- Error code: INVALID_ORIGIN

## Limitations

Origin verification does not replace authentication
and does not independently prevent XSS attacks.

The current policy is designed for browser-based
clients. Native applications and service-to-service
integrations will require separate security policies.

Browser integration testing is pending.
