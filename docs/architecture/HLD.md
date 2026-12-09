
# High-Level Design (HLD)

## FrontDesk AI

Version: 1.0
Author: Abhinav Mishra
Status: Proposed

## 1. Architecture Overview

FrontDesk AI follows a multi-tenant,
service-oriented architecture consisting of
a modular business backend, an independent
AI service and background workers.

The architecture prioritizes security,
maintainability, reliability and scalability.

## 2. System Architecture

```mermaid
flowchart TD
    U[Business Owner / Customer] --> WEB[React Frontend]
    C[Phone Caller] --> TEL[Telephony Gateway]

    WEB --> GW[Reverse Proxy]
    TEL --> VOICE[Real-Time Voice Service]

    GW --> API[Node.js Express API]
    VOICE --> AI[FastAPI AI Service]

    API --> DB[(MongoDB)]
    API --> REDIS[(Redis)]
    API --> AI

    AI -->|Authorized Tool Requests| API
    AI --> LLM[Gemini API]
    AI --> RAG[Knowledge Retrieval]
    RAG --> VECTOR[(Tenant-Scoped Vector Index)]

    REDIS --> WORKER[BullMQ Worker]

    WORKER --> EMAIL[Email Provider]
    WORKER --> WA[WhatsApp Provider]
    WORKER --> CAL[Calendar Provider]
```

## 3. Component Responsibilities

### 3.1 Frontend

Technology: React and TypeScript.

Responsibilities:

- Business administration dashboard.
- Authentication interface.
- Employee and customer management.
- Appointment management.
- AI chat and voice interface.
- Analytics visualization.
- Receptionist configuration.

### 3.2 Business Backend

Technology: Node.js, Express and TypeScript.

Responsibilities:

- Authentication and authorization.
- Tenant isolation.
- Business rules and validation.
- Appointment transactions.
- Customer and employee management.
- Subscription management.
- Audit logging.
- API communication.

### 3.3 AI Service

Technology: Python, FastAPI and LangGraph.

Responsibilities:

- Intent recognition.
- Conversation state management.
- Agent orchestration.
- Knowledge retrieval.
- Structured tool calling.
- Clarification and escalation.
- AI evaluation.

The AI service must not directly modify
critical business records.

Business operations must be executed through
authorized backend APIs.

### 3.4 Database

Technology: MongoDB.

Responsibilities:

- Organization records.
- User and membership records.
- Employee records.
- Customer records.
- Appointment records.
- Conversation metadata.
- Audit records.
- Billing records.

### 3.5 Redis

Responsibilities:

- Temporary caching.
- Distributed rate limiting.
- Short-lived application state.
- Background queue infrastructure.

Redis is not the authoritative database
for critical business records.

### 3.6 Background Workers

Technology: BullMQ.

Responsibilities:

- Email notifications.
- Appointment reminders.
- WhatsApp notifications.
- Document processing coordination.
- Scheduled tasks.
- Controlled retries.
- Failed-job management.

### 3.7 Voice and Telephony

Proposed technology: LiveKit, WebRTC
and compatible telephony providers.

Responsibilities:

- Real-time audio streaming.
- Speech recognition.
- Speech synthesis.
- Interruption handling.
- Incoming call routing.
- Human call transfer.

## 4. Multi-Tenant Architecture

The initial deployment will use a shared
database with tenant-scoped business records.

Tenant identity must be derived from trusted
authentication and routing information.

Every protected operation must validate
organization membership and permissions.

Knowledge retrieval, caching, background
jobs and AI tools must enforce tenant isolation.

## 5. Appointment Execution Workflow

1. Receive customer request.
2. Identify organization and customer context.
3. Recognize customer intent.
4. Extract appointment parameters.
5. Validate identity and permissions.
6. Check employee availability.
7. Obtain customer confirmation when required.
8. Execute an atomic booking operation.
9. Persist booking and notification outbox event.
10. Return verified booking result.
11. Process notifications asynchronously.

## 6. Security Architecture

- Role-based access control.
- Secure authentication.
- Tenant-scoped authorization.
- Input and output validation.
- API rate limiting.
- Secure service-to-service authentication.
- Secret management.
- Prompt injection safeguards.
- Audit logging.
- Encryption in transit.
- Data retention controls.

## 7. Reliability Architecture

- Idempotent business operations.
- Database concurrency control.
- Transactional outbox pattern.
- Background job retries.
- Dead-letter queue handling.
- External service timeouts.
- Circuit breakers.
- Human escalation.
- Backup and recovery procedures.

## 8. Scalability Strategy

- Stateless API instances.
- Horizontal application scaling.
- Independent AI service scaling.
- Independent worker scaling.
- Database indexing.
- Connection pooling.
- Caching.
- Load balancing.
- Queue-based workload management.

## 9. Deployment Strategy

Development:
- Local development environment.
- Docker Compose.

Initial production:
- Containerized services.
- AWS compute infrastructure.
- Managed database.
- HTTPS reverse proxy.

Future production:
- Managed container orchestration.
- Automated scaling.
- Managed secrets.
- Centralized monitoring.

## 10. Observability

- Structured application logs.
- Request correlation identifiers.
- Distributed tracing.
- Application metrics.
- AI evaluation metrics.
- Error monitoring.
- Health checks.
- Security audit records.

## 11. Architecture Decisions

ADR-001: Monorepo repository structure.

ADR-002: Modular monolith for business services.

ADR-003: Independent Python AI service.

ADR-004: Shared database with tenant isolation.

ADR-005: Asynchronous background processing.

ADR-006: Deterministic execution of critical
business operations.

ADR-007: Transactional outbox for reliable
event publishing.

## 12. Architecture Status

This document describes the proposed target
architecture.

Technology choices, performance targets and
deployment strategies remain subject to
implementation, testing and cost validation.
