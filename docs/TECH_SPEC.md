# Technical Specification - Employee Management System

## 1. Executive Overview
The **Employee Management System (EMS)** is a multi-tenant SaaS platform designed to centralize and secure employee demographic data for diverse organizations. The system emphasizes data integrity through a comprehensive version history (audit trail) and granular role-based access control (RBAC) to ensure organizational data isolation and privacy.

## 2. Multi-Tenancy & Data Isolation
### 2.1 Isolation Strategy
The system follows a **"Shared Database, Shared Schema"** architecture. Data isolation is enforced at the database level using a **Discriminator Column** (`OrganizationId`) on every tenant-specific table.

### 2.2 Access Control Logic
- **Tenant Scoping:** All database queries must include a filter: `WHERE OrganizationId = <CurrentTenantId>`.
- **Identity Context:** The `OrganizationId` is strictly derived from the authenticated user's secure token, ensuring a user can never "cross-talk" into another tenant's data.

## 3. Data Model (Core Entities)
| Entity | Description | Key Attributes |
| :--- | :--- | :--- |
| **Organization** | The primary tenant. | `Id (UUID)`, `Name`, `Slug`, `IsActive`, `CreatedAt` |
| **User** | System actors (Admin, HR, Employee). | `Id (UUID)`, `OrganizationId`, `RoleId`, `Email`, `PasswordHash` |
| **Role** | Defined access levels within a tenant. | `Id (Int)`, `Name`, `Permissions (JSON Array)` |
| **Employee** | Workforce records. | `Id (UUID)`, `OrganizationId`, `FirstName`, `LastName`, `DOB`, `Gender`, `Notes`, `IsDeleted` |
| **Address** | Multiple locations per employee. | `Id (UUID)`, `EmployeeId`, `Type`, `IsPrimary`, `Line1`, `City`, `State`, `PostalCode` |
| **AuditLog** | Comprehensive version history. | `Id (BigInt)`, `OrgId`, `UserId`, `EntityId`, `Action`, `OldValues (JSON)`, `NewValues (JSON)`, `Timestamp` |

## 4. Role-Based Access Control (RBAC)
Permissions are stored as a JSON array of strings within the `Role` entity to allow for granular and extensible access control:
- **SuperAdmin:** `["*"]` (Wildcard access to all tenant resources).
- **HR Manager:** `["employee:create", "employee:read", "employee:update", "employee:search", "audit:view"]`.
- **Employee:** `["employee:read_own", "employee:update_own_notes", "employee:update_own_address"]`.

## 5. Audit & Versioning Strategy
- **Full History:** Every `Create`, `Update`, or `Soft-Delete` operation must generate an audit entry.
- **Payload Reconstruction:** The `AuditLog` captures both `OldValues` and `NewValues` in JSON format. This allows the system to reconstruct the state of any record at any point in time for compliance and troubleshooting.
- **Audit Access:** Audit logs for an employee record are viewable by HR Managers and Super Admins.

## 6. Functional API Specification
### 6.1 Common Headers
- `Authorization: Bearer <JWT>`
- `Content-Type: application/json`
- `X-Correlation-ID: <UUID>` (Optional for tracing)

### 6.2 Key Endpoint Patterns
| Feature | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Employee Search** | `GET` | `/api/employees` | Search by Name/ID (Filtered by Org). |
| **Create Employee** | `POST` | `/api/employees` | Create profile + Multiple Addresses. |
| **Update Employee** | `PATCH` | `/api/employees/{id}` | Update profile/notes/addresses. |
| **View Audit** | `GET` | `/api/employees/{id}/audit` | Fetch version history for HR/Admin. |

## 7. Business Logic Flows
### 7.1 Onboarding Flow
Creating a new Organization and its first administrator is a high-privilege atomic operation:
1. **Request:** Receive Organization and SuperAdmin details.
2. **Transaction Start:**
   - Create `Organization` record.
   - Create `User` record associated with `Organization.Id`.
   - Assign `SuperAdmin` role to the user.
3. **Transaction Commit:** Send welcome email and activation link.
