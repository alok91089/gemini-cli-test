# Implementation Details - Employee Management System

## 1. System Components & Versions
- **Frontend:** Angular 17+ (Standalone Components, Signals, TypeScript 5.2+).
- **Backend:** .NET 8 WebAPI.
- **Database:** PostgreSQL 16+.
- **Deployment:** Docker & Docker Compose.

## 2. Infrastructure Setup
### 2.1 Backend ( .NET 8 WebAPI )
- **ORM:** Entity Framework Core (EF Core).
- **Architecture:** Clean Architecture with a Service Layer.
- **Tenant Scope:** Implemented using a custom `TenantProvider` that extracts the `OrganizationId` claim from the JWT token and applies it to a global `HasQueryFilter` in the `DbContext`.

### 2.2 Database ( PostgreSQL )
- **Primary Database:** Single shared instance for all tenants.
- **Audit Logs:** Stored in the `AuditLogs` table in the primary database for transaction consistency.
- **PK Strategy:** Use UUIDs (`Guid` in .NET) for all primary keys to prevent record discovery attacks across tenants.

## 3. Implementation Patterns
### 3.1 Audit Log Interceptor
Override `SaveChangesAsync` in the `DbContext` to automatically capture entity changes:
- **Approach:** Use the EF Core `ChangeTracker` to identify `Modified` and `Deleted` states.
- **Persistence:** Save audit logs in the same database transaction as the primary change to ensure data integrity.

### 3.2 Security & Authentication
- **Authentication:** Stateless **JWT (JSON Web Tokens)**.
- **Token Storage:** **HttpOnly, Secure, SameSite=Strict Cookies**. These are handled by the backend to ensure zero JavaScript access.
- **Role Storage:** Roles are assigned during user creation and embedded as claims in the JWT for role-based authorization in the API and UI.

## 4. API Specification Detail
### 4.1 Address Object ( JSON )
Used in the `addresses[]` array for both `Create` and `Update` payloads:
```json
{
  "type": "Home | Work | Other",
  "isPrimary": "boolean",
  "line1": "string",
  "line2": "string",
  "city": "string",
  "state": "string",
  "postalCode": "string",
  "country": "string"
}
```

### 4.2 Onboarding Logic ( Backend )
Implement a single transactional service method `CreateOrganizationAsync(onboardingRequest)`:
1. Validate system-level API Key or Master Token.
2. Initialize `IDbContextTransaction`.
3. Create `Organization`.
4. Create `SuperAdmin User` with `OrganizationId`.
5. Map default permissions for the `SuperAdmin` role.
6. Commit transaction and trigger welcome email.

## 5. Deployment strategy
- **Dockerization:**
  - `Dockerfile.api`: .NET multi-stage build (SDK to Runtime).
  - `Dockerfile.ui`: Angular build with Nginx for static serving.
- **Orchestration:** `docker-compose.yml` defining the API, UI, and a Postgres container with persistent volumes.
