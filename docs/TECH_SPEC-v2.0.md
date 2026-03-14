# Technical Specification - Employee Management System (EMS) v2.0

## 1. Executive Overview
The **Employee Management System (EMS) v2.0** is a secure, multi-tenant SaaS platform. This version introduces public organization onboarding, robust data isolation through Row-Level Security (RLS) patterns, complex multi-address management, and a human-readable audit trail for compliance.

## 2. Architecture & Workflows
*   **Multi-Tenancy:** Shared Database, Shared Schema. Isolation is enforced via a mandatory `OrganizationId` on all tenant entities.
*   **Audit Interceptor Pattern:** A middleware/interceptor layer captures entity changes (Old vs New) during the `Save` lifecycle to generate immutable, human-readable audit logs.
*   **Soft Delete:** Records are flagged with `IsDeleted = true` instead of physical removal. Global query filters exclude these from all standard operations.

## 3. Data Models

### 3.1 Core Entities
| Entity | Attributes | Constraints |
| :--- | :--- | :--- |
| **Organization** | `Id (UUID)`, `Name`, `Slug (String)`, `IsActive`, `CreatedAt` | `Slug` must be unique and alphanumeric. |
| **User** | `Id (UUID)`, `OrgId`, `RoleId (Int)`, `Email`, `PasswordHash` | `Email` unique within `OrgId`. |
| **Role** | `Id (Int)`, `Name (String)`, `Permissions (JSON Array)` | System-wide constants (Seeded). |
| **Employee** | `Id (UUID)`, `OrgId`, `FirstName`, `LastName`, `DOB (Date)`, `Gender (Enum)`, `Notes (Text)`, `IsDeleted (Bool)` | `DOB` cannot be in the future. |
| **Address** | `Id (UUID)`, `EmployeeId`, `Type (Home/Mailing/Work)`, `IsPrimary (Bool)`, `Line1`, `Line2`, `City`, `State`, `PostalCode`, `Country` | Only one `IsPrimary` per Employee. |
| **AuditLog** | `Id (BigInt)`, `OrgId`, `UserId`, `EntityId`, `Action`, `Description (Human Readable)`, `OldValues (JSON)`, `NewValues (JSON)`, `Timestamp` | Read-only/Immutable. |

### 3.2 Role & Permission Mapping
The `RoleId` in the `User` table maps to the following system-defined constants. These should be seeded in the database:

| RoleId | Role Name | Permissions (JSON Array) | Description |
| :--- | :--- | :--- | :--- |
| **1** | `SuperAdmin` | `["*"]` | Full access to all tenant resources and organization settings. |
| **2** | `HRManager` | `["emp:create", "emp:read", "emp:update", "emp:search", "audit:view"]` | Manage workforce data and monitor change history. |
| **3** | `Employee` | `["emp:read_own", "emp:update_notes_own", "emp:update_addr_own"]` | Access and update their own profile data only. |

## 4. API Specifications

### 4.1 Organization Onboarding
*   **POST** `/api/onboard` (Public)
*   **Request:**
```json
{
  "organizationName": "Acme Corp",
  "organizationSlug": "acme-corp",
  "adminEmail": "admin@acmecorp.com",
  "password": "SecurePassword123!"
}
```
*   **Response (201):**
```json
{
  "message": "Organization created successfully.",
  "organizationId": "550e8400-e29b-41d4-a716-446655440000",
  "loginUrl": "/login"
}
```

### 4.2 Authentication
*   **POST** `/api/login`
*   **Request:** `{"email": "...", "password": "..."}`
*   **Response (200):**
```json
{
  "token": "JWT_STRING",
  "user": {
    "id": "USER_UUID",
    "role": "SuperAdmin",
    "roleId": 1,
    "orgId": "ORG_UUID"
  }
}
```

### 4.3 Employee Management
*   **GET** `/api/employees` (Paginated List)
*   **Response (200):**
```json
{
  "totalCount": 150,
  "items": [{
    "id": "UUID",
    "employeeId": "EMP-001",
    "fullName": "John Doe",
    "gender": "Male",
    "dob": "1990-05-15",
    "primaryAddress": {
      "type": "Home",
      "line1": "123 Maple St",
      "city": "New York",
      "state": "NY",
      "postalCode": "10001",
      "country": "USA"
    }
  }]
}
```

*   **GET** `/api/employees/{id}` (Full Detail)
*   **Response (200):**
```json
{
  "id": "UUID",
  "firstName": "John",
  "lastName": "Doe",
  "dob": "1990-05-15",
  "gender": "Male",
  "notes": "Notes content",
  "addresses": [{
    "id": "ADDR_UUID",
    "type": "Home",
    "isPrimary": true,
    "line1": "123 Maple St",
    "line2": "Apt 4B",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "USA"
  }]
}
```

*   **PATCH** `/api/employees/{id}` (Update)
*   **Request:**
```json
{
  "firstName": "Johnny",
  "lastName": "Doe",
  "dob": "1990-05-15",
  "gender": "Male",
  "notes": "Updated notes",
  "addresses": [
    {
      "id": "EXISTING_ADDR_UUID",
      "type": "Home",
      "isPrimary": false,
      "line1": "789 New Way",
      "line2": null,
      "city": "Jersey City",
      "state": "NJ",
      "postalCode": "07302",
      "country": "USA"
    },
    {
      "type": "Work",
      "isPrimary": true,
      "line1": "456 Office Blvd",
      "city": "New York",
      "state": "NY",
      "postalCode": "10010",
      "country": "USA"
    }
  ]
}
```

### 4.4 Audit Logs
*   **GET** `/api/employees/{id}/audit`
*   **Response (200):**
```json
[{
  "timestamp": "2026-03-13T10:05:00Z",
  "user": "hr-manager@acmecorp.com",
  "description": "Address 'Home' updated: City changed from 'Austin' to 'Jersey City'"
}]
```

## 5. Security & Isolation
*   **JWT Claims:** Must include `org_id` and `role_id`.
*   **Global Filters:** Database queries must automatically append `WHERE OrganizationId = [Claim.OrgId] AND IsDeleted = false`.
*   **RBAC Enforcement:** Middleware must validate the `Permissions` array associated with the `role_id` in the JWT before allowing access to specific endpoints.

## 6. Frontend Specifications
*   **Reactive Forms:** Use `FormArray` for dynamic address blocks.
*   **Validation:** Enforcement of `DOB` (past date) and mandatory fields.
*   **Interceptors:** A `TenantInterceptor` to inject headers and handle auth errors globally.
