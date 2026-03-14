# Implementation Plan - Employee Management System (EMS) v2.0

## Technology Stack
- **Frontend:** Angular 17+ (Standalone Components), TypeScript, Tailwind CSS
- **API:** .NET 8 (Minimal APIs), Entity Framework Core (Code First), PostgreSQL, Serilog, Swagger/OpenAPI
- **Testing:** xUnit, Jasmine/Karma (Frontend)
- **Containerization:** Docker Support (implied)

## Phase 0: Prerequisites & Project Setup
- [ ] [P0-01] Install .NET 8 SDK, Node.js (LTS), and Docker Desktop.
- [ ] [P0-02] Verify `gemini` CLI tools and extensions (if applicable).
- [ ] [P0-03] Initialize a new Git repository (if not present).
- [ ] [P0-04] Create the project directory structure: `src/api` and `src/ui`.

## Phase 1: Backend Core & Infrastructure (API)
- [ ] [BE-01] Create a new .NET 8 Web API project (`EmployeeManagement.Api`) in `src/api` using the Minimal API template.
- [ ] [BE-02] Add NuGet packages: `Microsoft.EntityFrameworkCore.Design`, `Npgsql.EntityFrameworkCore.PostgreSQL`, `Serilog.AspNetCore`, `Microsoft.AspNetCore.OpenApi`.
- [ ] [BE-03] Configure Serilog for logging in `Program.cs` and `appsettings.json`.
- [ ] [BE-04] Define the Core Entities in `src/api/Core/Entities`: `Organization`, `User`, `Role`, `Employee`, `Address`, `AuditLog`.
- [ ] [BE-05] Implement `ApplicationDbContext` in `src/api/Infrastructure/Data` with `DbSet` properties for all entities.
- [ ] [BE-06] Configure Entity Framework relationships and constraints (indexes, foreign keys) using Fluent API in `OnModelCreating`.
- [ ] [BE-07] Implement the **Global Query Filter** for `OrganizationId` and `IsDeleted` on `Employee` and other tenant-specific entities.
- [ ] [BE-08] Create the `AuditInterceptor` class inheriting from `SaveChangesInterceptor` to handle human-readable audit logging and change tracking (OldValues vs NewValues).
- [ ] [BE-09] Register `ApplicationDbContext` and `AuditInterceptor` in `Program.cs` (DI container).
- [ ] [BE-10] Create and apply the initial EF Core Migration (`InitialCreate`) to generate the database schema.
- [ ] [BE-11] Seed the `Role` table with system constants (`SuperAdmin`, `HRManager`, `Employee`).

## Phase 2: Backend Security & Authentication
- [ ] [BE-12] Implement `ITenantProvider` service to extract `OrganizationId` from the current HttpContext/Claims.
- [ ] [BE-13] Configure JWT Authentication in `Program.cs` (Issuer, Audience, Secret Key from config).
- [ ] [BE-14] Define Authorization Policies based on the `Permissions` claim (e.g., `RequireHRManager`).
- [ ] [BE-15] Create the **Organization Onboarding** endpoint (`POST /api/onboard`) as a Minimal API group.
    - Validate Slug uniqueness.
    - Create Organization and SuperAdmin User atomically.
- [ ] [BE-16] Create the **Login** endpoint (`POST /api/login`).
    - Validate credentials.
    - Generate JWT with `sub`, `org_id`, `role_id`, and permissions.

## Phase 3: Backend Features (Employee Management)
- [ ] [BE-17] Create `EmployeeService` (or use MediatR handlers if preferred) to handle business logic.
- [ ] [BE-18] Implement **Create Employee** endpoint (`POST /api/employees`).
    - Validate `DOB` (past date) and mandatory fields.
    - Handle nested Address creation.
- [ ] [BE-19] Implement **Get Employees** endpoint (`GET /api/employees`).
    - Support pagination (`page`, `pageSize`) and filtering (`name`, `employeeId`).
- [ ] [BE-20] Implement **Get Employee Detail** endpoint (`GET /api/employees/{id}`).
    - Return full profile including all addresses.
- [ ] [BE-21] Implement **Update Employee** endpoint (`PATCH /api/employees/{id}`).
    - Handle partial updates.
    - Manage Address updates (Add new vs Update existing).
    - Enforce "Single Primary Address" rule (unset others if one is set to Primary).
- [ ] [BE-22] Implement **Soft Delete** endpoint (`DELETE /api/employees/{id}`).
    - Set `IsDeleted = true`.
- [ ] [BE-23] Implement **Get Audit Logs** endpoint (`GET /api/employees/{id}/audit`).
    - Restrict access to `HRManager` and `SuperAdmin`.

## Phase 4: Frontend Setup & Core (Angular)
- [ ] [FE-01] Create a new Angular 17+ project in `src/ui` with `scss` and strict typing enabled.
- [ ] [FE-02] Configure Tailwind CSS (`tailwind.config.js`) and include standard styles in `styles.scss`.
- [ ] [FE-03] Set up Angular folder structure: `core`, `features`, `shared`.
- [ ] [FE-04] Implement `AuthService` in `core/services` to handle Login and Token storage.
- [ ] [FE-05] Create `AuthInterceptor` to attach the JWT to outgoing requests.
- [ ] [FE-06] Create `TenantInterceptor` (optional/merged with Auth) to handle global 401/403 errors.
- [ ] [FE-07] Implement `AuthGuard` to protect routes based on authentication state.
- [ ] [FE-08] Create the **Login Component** (`features/auth/login`) and route.

## Phase 5: Frontend Features (Employee Management)
- [ ] [FE-09] Create **Onboarding Component** (`features/onboarding`) for public organization registration.
- [ ] [FE-10] Implement `EmployeeService` in `core/services` to consume the API endpoints.
- [ ] [FE-11] Create **Employee List Component** (`features/employees/list`).
    - Implement Server-side pagination and search.
    - Add "Soft Delete" action button with confirmation.
- [ ] [FE-12] Create **Employee Form Component** (`features/employees/form`).
    - Use Reactive Forms.
    - Implement `FormArray` for dynamic "Add Address" functionality.
    - Implement "Primary Address" toggle logic (ensure only one is true).
- [ ] [FE-13] Implement **Employee Detail/Audit Component** (`features/employees/detail`).
    - Display read-only profile.
    - Render the Audit Log timeline for authorized users.
- [ ] [FE-14] Add Navigation/Sidebar component to switch between views.

## Phase 6: Testing & Quality Assurance
- [ ] [QA-01] Write Unit Tests for `AuditInterceptor` logic (Backend).
- [ ] [QA-02] Write Unit Tests for `EmployeeService` business logic (Backend).
- [ ] [QA-03] Write Integration Tests for the `Onboarding` flow (API).
- [ ] [QA-04] Verify "Soft Delete" functionality (Backend test: ensure record is hidden from GET).
- [ ] [QA-05] Verify "Row Level Security" (Backend test: create two tenants, ensure Tenant A cannot see Tenant B's data).
- [ ] [QA-06] Run Angular Linting and Fix any style issues.

## Phase 7: Finalization & Documentation
- [ ] [FN-01] Perform a full end-to-end manual test of the "Onboard -> Login -> Create Employee -> Edit -> Delete -> Audit" flow.
- [ ] [FN-02] Clean up temporary files and unused dependencies.
- [ ] [FN-03] Update `README.md` with:
    - Architecture Overview.
    - Setup Instructions (Backend & Frontend).
    - Default Credentials (if any/seeded).
