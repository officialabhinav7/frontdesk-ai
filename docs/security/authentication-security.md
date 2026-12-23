# Authentication Security

## 1. Password Security

Passwords are hashed using Argon2id before being
stored in MongoDB.

Plaintext passwords must never be stored or logged.

Configuration:

- Memory cost: 19456 KiB
- Time cost: 2
- Parallelism: 1
- Minimum registration password length: 15 characters
- Maximum password length: 128 characters

## 2. Access Token Security

Access tokens are signed using HS256.

Token verification validates:

- Signature
- Expiration
- Signing algorithm
- Issuer
- Audience
- Token type
- User identifier
- Session identifier

Access tokens have a maximum lifetime of 15 minutes.

## 3. Refresh Token Security

Refresh tokens contain a UUID session identifier
and a cryptographically random 256-bit secret.

Only SHA-256 hashes of refresh tokens are stored
in Redis.

Plaintext refresh tokens must not appear in logs
or JSON responses.

## 4. Cookie Security

Refresh tokens use HttpOnly cookies.

Security configuration:

- HttpOnly enabled
- Secure enabled in production
- SameSite strict
- Restricted authentication path
- Host-only cookie
- Fixed session expiration

HttpOnly reduces direct JavaScript access to cookies
but does not eliminate all XSS-related risks.

## 5. Refresh Token Rotation

Every successful refresh generates a replacement
refresh token.

Redis Lua scripts perform atomic token comparison
and replacement.

Previously used token hashes are retained until
session expiration.

The current implementation rejects reused tokens
with HTTP 409 without automatically revoking the
entire session.

## 6. CSRF Protection

Refresh and logout endpoints validate the request
Origin header against the configured frontend origin.

Additional CSRF protection and security review
are planned.

## 7. Session Revocation

Logout removes the corresponding Redis session,
used-token history and user session index entry.

Previously issued JWTs may remain cryptographically
valid until expiration.

Session-aware authorization middleware is required
for immediate rejection of revoked sessions.

## 8. Infrastructure Security

Development Redis is bound to the local loopback
interface.

Production requirements include:

- Private network access
- Redis authentication
- TLS encryption
- Secure secret management
- Restricted database permissions
- Monitoring and alerting

## 9. Remaining Security Work

- Authentication rate limiting
- Brute-force protection
- Session-aware JWT authorization
- Login CSRF protection
- Stronger refresh-token replay response
- Concurrent refresh and logout coordination
- Lost refresh response handling
- Email verification
- Password reset
- Logout from all devices
- Redis failure handling
- Automated security testing
- Production secret management

## 10. Security Status

Authentication security is under active development.

Compilation checks have passed, but complete
runtime and security testing are pending.

The system must not be considered production-ready
until the remaining security controls and tests
have been completed.
