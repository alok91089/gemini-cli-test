# Employee Management System (EMS)

A multi-tenant SaaS platform for managing employee records with strict data isolation, role-based access control (RBAC), and comprehensive audit logging.

## 🚀 Overview

EMS allows multiple organizations to manage their workforce securely. It ensures that each organization's data is isolated and every change to a record is logged for compliance.

### Core Features
- **Multi-Tenancy:** Data isolation using a "Shared Database, Discriminator Column" strategy.
- **RBAC:** Granular permissions for Super Admin, HR, and Employee roles.
- **Audit Logging:** Full version history (Old/New values) for every Create, Update, and Delete operation.
- **Security:** HttpOnly, Secure Cookies for authentication; JSON Web Tokens (JWT) for authorization.

## 🛠 Tech Stack

- **Frontend:** Angular 17+ (Standalone Components, Signals, Nginx)
- **Backend:** .NET 8 WebAPI (Clean Architecture, EF Core)
- **Database:** PostgreSQL 16+
- **Infrastructure:** Docker & Docker Compose

## 📂 Project Structure

```
employee-management/
├── docs/                   # Documentation (PRD, Tech Spec, Implementation Plan)
├── scripts/                # Utility scripts (e.g., e2e-test.ps1)
├── src/
│   ├── api/                # Backend (.NET 8 Solution)
│   │   ├── EmployeeManagement.Api/           # API Entry Point
│   │   ├── EmployeeManagement.Core/          # Entities, Interfaces, DTOs
│   │   └── EmployeeManagement.Infrastructure/# EF Core, Services, Repositories
│   └── ui/                 # Frontend (Angular Application)
└── docker-compose.yml      # Orchestration for API, UI, and DB
```

## ⚡ Getting Started

### Prerequisites
- Docker Desktop (Running)

### Running the Application

1.  **Start the System:**
    ```bash
    docker compose up --build
    ```
    *Wait for all containers to start. The UI will be available at http://localhost:8081.*

2.  **Onboard an Organization (First-Time Setup):**
    Use the provided PowerShell script to run an end-to-end test which includes onboarding:
    ```powershell
    ./scripts/e2e-test.ps1
    ```
    *Or manually via cURL:*
    ```bash
    curl -X POST http://localhost:8081/api/admin/onboard \
      -H "Content-Type: application/json" \
      -H "X-Admin-Key: EMS_SUPER_SECRET_MASTER_KEY_2026" \
      -d '{"organizationName": "My Corp", "organizationSlug": "my-corp", "adminEmail": "admin@mycorp.com", "adminPassword": "Password123!"}'
    ```

3.  **Access the UI:**
    - Open [http://localhost:8081](http://localhost:8081)
    - Login with the credentials created during onboarding.

## 🔐 Security & Architecture

### Authentication
- **Flow:** User logs in -> Server issues JWT -> Token stored in `HttpOnly` Cookie (`ems_auth_token`).
- **CSRF Protection:** Strict SameSite cookie policy.

### Data Isolation
- A global EF Core `QueryFilter` automatically appends `WHERE OrganizationId = '...'` to every database query based on the current user's token claims. This prevents cross-tenant data leakage at the deepest level.

### Audit Trail
- An EF Core `SaveChangesInterceptor` captures every entity change within a transaction.
- Changes are serialized to JSON and stored in the `AuditLogs` table, linked to the `OrganizationId` and `UserId`.

## 🧪 Testing
Run the automated end-to-end test script to verify all core functions:
```powershell
./scripts/e2e-test.ps1
```
