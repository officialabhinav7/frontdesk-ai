# Rate Limiting and Brute-Force Protection

## Overview

FrontDesk AI uses distributed Redis-based rate limiting
to reduce API abuse and repeated authentication attempts.

## Technologies

- express-rate-limit
- rate-limit-redis
- Redis

## Initial Rate Limiting Policies

| Category | Limit | Window |
|---|---:|---|
| General API | 100 | 1 minute |
| Registration | 5 | 15 minutes |
| Login per IP | 10 | 15 minutes |
| Login per account | 5 | 15 minutes |
| Token refresh | 30 | 1 minute |
| Logout | 20 | 1 minute |

## Redis Key Structure

- rate-limit:global:
- rate-limit:register:
- rate-limit:login:
- rate-limit:login-account:
- rate-limit:refresh:
- rate-limit:logout:

## Account-Based Protection

Account identifiers are generated using SHA-256
hashes of normalized email addresses.

## Failure Policy

Rate limiting follows a fail-closed policy.

Requests are not allowed to bypass the limiter
when the Redis store fails.

## HTTP Response

Rate limit violations return:

- HTTP status: 429
- Error code: RATE_LIMIT_EXCEEDED

## Known Limitations

- Account limits count successful and failed attempts.
- Account limits may temporarily block legitimate users.
- Trusted reverse proxy configuration is pending.
- Production thresholds require traffic analysis.
- Runtime and distributed concurrency tests are pending.
- Stronger email identifier privacy is planned.
