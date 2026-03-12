# Implementation Plan - Employee Management System

## Phase 0: Pre-requisites & Tooling
- [x] [P0-1] Install .NET 8 SDK and Entity Framework Core CLI (`dotnet tool install --global dotnet-ef`).
- [x] [P0-2] Install Node.js (v18+) and Angular CLI (`npm install -g @angular/cli`).
- [x] [P0-3] Setup local PostgreSQL 16 instance or Docker Desktop.

## Phase 1: Project Scaffolding
- [x] [P1-1] Initialize .NET 8 WebAPI project with Clean Architecture folders (`Core`, `Infrastructure`, `API`).
- [x] [P1-2] Initialize Angular 17 project with standalone component configuration.
- [x] [P1-3] Create `docker-compose.yml` with PostgreSQL and basic network configuration.

## Phase 2: Database & Multi-Tenancy Foundation
- [x] [P2-1] Define `Organization`, `User`, and `Role` entities in `Core/Entities`.
- [x] [P2-2] Configure EF Core `DbContext` with PostgreSQL provider in `Infrastructure`.
- [x] [P2-3] Implement `ITenantProvider` to extract `OrganizationId` from JWT Claims.
- [x] [P2-4] Apply Global Query Filter (`HasQueryFilter`) for `OrganizationId` on all tenant entities.
- [x] [P2-5] Create and apply initial EF Core migration for Identity and Tenant tables.

## Phase 3: Identity & Onboarding (Backend)
- [x] [P3-1] Implement `OnboardingService` to create Organization and SuperAdmin in a single transaction.
- [x] [P3-2] Setup JWT Authentication middleware with secure cookie handling configuration.
- [x] [P3-3] Create `AuthService` for Login logic and generating scoped JWT tokens.
- [x] [P3-4] Implement `POST /api/admin/onboard` endpoint (protected by master key).
- [x] [P3-5] Implement `POST /api/auth/login` endpoint (sets HttpOnly secure cookie).

## Phase 4: Employee & Address Entities
- [x] [P4-1] Define `Employee` and `Address` entities with UUID Primary Keys.
- [x] [P4-2] Configure One-to-Many relationship between Employee and Address in EF Core.
- [x] [P4-3] Implement `EmployeeDTO` and `AddressDTO` for API request/response.
- [x] [P4-4] Create and apply database migration for Employee and Address tables.

## Phase 5: Audit Logging Mechanism
- [x] [P5-1] Define `AuditLog` entity to store JSON `OldValues` and `NewValues`.
- [x] [P5-2] Implement `AuditInterceptor` by overriding `DbContext.SaveChangesAsync` to track changes.
- [x] [P5-3] Register the Interceptor in the `DbContext` configuration.
- [x] [P5-4] Implement `GET /api/employees/{id}/audit` endpoint (HR/Admin access only).

## Phase 6: Core API Implementation
- [x] [P6-1] Implement `EmployeeService` with CRUD operations (Create, Search, Patch).
- [x] [P6-2] Implement `POST /api/employees` with support for multiple addresses.
- [x] [P6-3] Implement `GET /api/employees` with server-side search/filtering by name.
- [x] [P6-4] Implement `PATCH /api/employees/{id}` for partial updates (Notes/Addresses).
- [x] [P6-5] Implement "Soft Delete" logic (setting `IsDeleted = true`).

## Phase 7: Angular - Core & Auth
- [x] [P7-1] Create `AuthService` and `AuthInterceptor` to handle credentials and errors.
- [x] [P7-2] Implement Login Component and basic Layout (Sidenav/Header).
- [x] [P7-3] Implement `PermissionGuard` for RBAC-based route protection.

## Phase 8: Angular - Employee Management
- [x] [P8-1] Create `EmployeeSearch` component with filtering capabilities.
- [x] [P8-2] Implement `EmployeeForm` component using Angular Reactive Forms and `FormArray` for addresses.
- [x] [P8-3] Create `AuditHistory` view to display version logs in a readable format.
- [x] [P8-4] Integrate Frontend with Backend API endpoints.

## Phase 9: Containerization & Finalization
- [x] [P9-1] Create multi-stage `Dockerfile` for .NET 8 Backend.
- [x] [P9-2] Create multi-stage `Dockerfile` for Angular (Nginx) Frontend.
- [x] [P9-3] Finalize `docker-compose.yml` to orchestrate API, UI, and DB.
- [x] [P9-4] Verify end-to-end functionality (Onboarding -> Login -> Create -> Audit).

## Phase 10: Documentation
- [x] [P10-1] Create a `README.md` file explaining the architecture, file structure, and how to run the app via Docker.
- [x] [P10-2] Document API usage and local testing steps.
