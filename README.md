
# FrontDesk AI

> Autonomous, multi-tenant AI receptionist and
> business workflow automation platform.

![Status](https://img.shields.io/badge/Status-In%20Development-orange)
![Architecture](https://img.shields.io/badge/Architecture-Multi--Tenant-blue)
![Version](https://img.shields.io/badge/Version-0.1.0--dev-green)

## Overview

FrontDesk AI is a production-oriented SaaS platform
designed to automate front-office operations using
Agentic AI, Generative AI, real-time voice technology,
and secure business workflow execution.

Businesses will be able to configure and deploy
their own intelligent AI receptionist without
building custom AI infrastructure.

## Problem Statement

Traditional receptionist operations face challenges:

- Limited working hours.
- Missed customer calls.
- Manual appointment scheduling.
- Repetitive customer enquiries.
- Human errors in routine operations.
- Increasing operational costs.
- Difficulty handling multiple customers concurrently.

## Proposed Solution

FrontDesk AI aims to provide an intelligent,
configurable receptionist capable of understanding
customer requests and executing authorized business
operations through validated backend services.

## Planned Features

- Multi-tenant SaaS architecture.
- Authentication and role-based access control.
- Business and employee management.
- Intelligent appointment scheduling.
- Autonomous AI agent orchestration.
- Retrieval-Augmented Generation (RAG).
- Conversation memory.
- Real-time multilingual voice interactions.
- Telephone call integration.
- Email and WhatsApp automation.
- Visitor management and digital kiosk.
- Custom business workflow automation.
- Subscription and billing management.
- Analytics and reporting.
- Human escalation and failure recovery.
- AI evaluation and accuracy monitoring.

## Planned Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Redux Toolkit
- TanStack Query

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- Redis
- BullMQ
- Socket.IO

### Artificial Intelligence

- Python
- FastAPI
- LangGraph
- LangChain
- Gemini API
- Vector Search
- Retrieval-Augmented Generation
- Structured Tool Calling

### Voice and Communication

- WebRTC
- LiveKit
- Speech-to-Text
- Text-to-Speech
- Telephony Integration
- WhatsApp Business API

### Infrastructure and DevOps

- Docker
- Docker Compose
- Nginx
- AWS
- GitHub Actions
- Terraform

### Testing and Observability

- Vitest
- Supertest
- Pytest
- Playwright
- k6
- OpenTelemetry
- Prometheus
- Grafana

## Repository Structure

```text
frontdesk-ai/
├── apps/
│   ├── web/
│   ├── api/
│   ├── ai-service/
│   └── worker/
├── packages/
├── infrastructure/
├── docs/
├── tests/
├── .github/
├── .gitignore
└── README.md
```

## Engineering Principles

- Security by design.
- Tenant isolation.
- Deterministic business execution.
- Modular and maintainable architecture.
- Automated testing.
- Idempotent operations.
- Fault tolerance.
- Observability.
- Privacy and data protection.
- Measurable AI reliability.

## AI Reliability

The AI reasoning layer will not directly modify
critical business data.

All critical operations must pass through
authenticated, authorized and validated backend
services.

The system will prioritize verified information,
safe execution, clarification and human escalation
over unsupported AI-generated responses.

## Development Roadmap

- [ ] Phase 1: Project foundation
- [ ] Phase 2: Authentication and multi-tenancy
- [ ] Phase 3: Core business services
- [ ] Phase 4: Agentic AI and RAG
- [ ] Phase 5: Real-time voice and telephony
- [ ] Phase 6: External integrations
- [ ] Phase 7: Commercial SaaS features
- [ ] Phase 8: Security and reliability
- [ ] Phase 9: Cloud deployment
- [ ] Phase 10: Customer pilot and optimization

## Development Status

FrontDesk AI is currently under active development.

The architecture, features and technology choices
described above represent the planned product.
Implementation and benchmark results will be
documented progressively.

## Author

**Abhinav Mishra**

- GitHub: https://github.com/officialabhinav7

## License

Copyright © 2026 Abhinav Mishra.
All rights reserved.

Public access to this repository does not grant
permission to redistribute or commercially reuse
its contents without authorization.


## Authentication and Session Management

### Implemented

- [x] User registration
- [x] Argon2id password hashing
- [x] User login
- [x] JWT access token generation
- [x] Docker-based Redis infrastructure
- [x] Redis session management
- [x] Independent device sessions
- [x] Opaque refresh token generation
- [x] Refresh token hashing
- [x] HttpOnly refresh cookies
- [x] Atomic refresh token rotation
- [x] Refresh token reuse detection
- [x] Session revocation and logout
- [x] Trusted-origin validation for refresh and logout

### In Progress

- [ ] Protected API middleware
- [ ] Immediate access token revocation
- [ ] Authentication rate limiting
- [ ] Email verification
- [ ] Password reset
- [ ] Google OAuth
- [ ] Comprehensive authentication testing

### Technical Documentation

- [Session Architecture](docs/architecture/session-management.md)
- [Authentication API](docs/api/authentication-api.md)
- [Authentication Security](docs/security/authentication-security.md)

> Authentication is under active development.
> Runtime integration and security testing are pending.
- [x] JWT authentication middleware
- [x] Redis session verification
- [x] Session ownership verification
- [x] MongoDB account status verification
- [x] Reusable authentication context
- [x] Current user profile API
- [x] Distributed rate limiting
- [x] Account-based brute-force protection
- [x] Origin-based CSRF protection
- [ ] Authentication integration testing
- [ ] Email verification
- [ ] Password reset
- [ ] Google OAuth
- [ ] Multi-tenant authorization