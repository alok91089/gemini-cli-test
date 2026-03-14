# Product Requirement Document (PRD) - Multi-Tenant Employee Management System (EMS) v2.0

## 1. Executive Summary
The **Employee Management System (EMS)** is a multi-tenant SaaS platform designed to centralize and secure employee demographic data for diverse organizations. The system emphasizes data integrity through a comprehensive audit trail and granular Role-Based Access Control (RBAC) to ensure organizational data isolation and privacy.

## 2. User Personas
| Persona | Role | Primary Goal |
| :--- | :--- | :--- |
| **Super Admin** | System Administrator | Manage organization-wide settings and oversee all employee data and access. |
| **HR Manager** | Data Steward | Create, search, and maintain accurate records for the workforce; monitor data integrity via audit logs. |
| **Employee** | Self-Service User | View their own profile and update personal contact information and notes. |

## 3. Functional Requirements

### 3.1 Organization Onboarding (Public)
- **User Goal:** Enable a new organization to register and establish its first administrative account without needing an existing login.
- **User Role(s):** Public (Anonymous).
- **UI Journey:** User navigates to the public `/onboard` page. A registration form is displayed with fields: `Organization Name`, `Organization Slug` (used for URL/tenant ID), `Admin Email`, and `Password`. Upon clicking "Register", the system creates the organization and the SuperAdmin account.
- **Success Criteria:** 
    - Organization and SuperAdmin user records are created successfully.
    - User is redirected to the login page with a success message.
    - Slug collision (duplicate URL) is handled with a clear validation error.

### 3.2 Authentication & Multi-Tenant Security
- **User Goal:** Securely access organization-specific data.
- **User Role(s):** All Roles.
- **UI Journey:** User enters credentials at `/login`. The system validates the user and their organization membership.
- **Success Criteria:** 
    - JWT token issued containing `OrganizationId` and `RoleId`.
    - Every subsequent API request validates the `OrganizationId` to prevent cross-tenant data leakage.

### 3.3 Employee Profile Creation
- **User Goal:** Register a new employee into the organization's database.
- **User Role(s):** HR Manager, Super Admin.
- **UI Journey:** 
    1. User navigates to the "Employee List" page and clicks the "Add Employee" button.
    2. A multi-section form is displayed. **Section 1 (Demographics):** `First Name`, `Last Name`, `DOB` (date picker), `Gender` (dropdown), and `Notes` (textarea).
    3. **Section 2 (Addresses):** Users can add one or more addresses using an "Add Address" button.
    4. Upon clicking "Save", the system validates all fields. If valid, the record is saved, a success toast is shown, and the user is redirected to the Employee List.
- **Success Criteria:** 
    - `DOB` cannot be a future date.
    - All mandatory fields (`FirstName`, `LastName`, `DOB`, `Gender`) are validated before submission.
    - A new Audit Log entry is automatically generated.

### 3.4 Managing Multiple Addresses
- **User Goal:** Maintain multiple contact locations for an employee (e.g., Home and Mailing).
- **User Role(s):** HR Manager, Super Admin, Employee (Own profile).
- **UI Journey:** 
    1. Within the Employee form, an "Add Address" button appends a new address block.
    2. Each address block contains: `Type` (Hardcoded: Home, Mailing, Work), `Line 1`, `Line 2` (Optional), `City`, `State`, `Postal Code`, and `Country`.
    3. Each block has a "Remove" button to delete that specific address before saving.
    4. Users can toggle a "Primary" checkbox (only one address can be primary).
- **Success Criteria:** 
    - Supports saving zero, one, or multiple addresses per employee.
    - At least one address is required if the organization policy mandates it (default: optional).

### 3.5 Employee Profile Update & Save Lifecycle
- **User Goal:** Modify existing employee information and ensure changes are persisted accurately.
- **User Role(s):** HR Manager, Super Admin, Employee (Notes/Address only).
- **UI Journey:** 
    1. User clicks "Edit" on an employee record.
    2. The form loads with existing data. User modifies fields or addresses.
    3. User clicks "Update". The system performs a "diff" check.
    4. If valid, the database is updated, and the user remains on the edit page or is redirected back with a "Changes Saved" notification.
- **Success Criteria:** 
    - Existing addresses can be updated or deleted.
    - The Audit Log captures exactly which fields were changed (Old vs New).

### 3.6 Employee List & Search Interface
- **User Goal:** Browse and filter the organization's workforce to perform management tasks.
- **User Role(s):** HR Manager, Super Admin.
- **UI Journey:**
    1. **Initial State:** Upon landing, the system displays a paginated table of all active (non-deleted) employees belonging to the tenant.
    2. **Search Controls:** A search bar is visible at the top with a "Search" and "Clear" button. User can search by `Name` (partial match) or `Employee ID` (exact match).
    3. **Table Columns:** The list displays: `Employee ID`, `Full Name`, `Gender`, `DOB`, `Primary Address` (City, State), and `Actions`.
    4. **Row Actions:** Each row includes buttons/icons for:
        - **View:** Opens the profile in read-only mode with the change history link.
        - **Edit:** Opens the employee profile in editable mode.
        - **Delete:** Triggers the soft-delete confirmation modal.
- **Success Criteria:** 
    - The list strictly filters out records marked as `IsDeleted`.
    - The "Clear" button resets the search and restores the full employee list.
    - Search results are scoped to the logged-in user's organization.

### 3.7 Soft Delete
- **User Goal:** Deactivate an employee record without permanent deletion.
- **User Role(s):** HR Manager, Super Admin.
- **UI Journey:** User clicks "Delete" on the Employee List or Profile page. A confirmation modal asks: "Are you sure you want to archive this employee?".
- **Success Criteria:** 
    - The record's `IsDeleted` flag is set to true.
    - The employee no longer appears in active searches or lists.
    - **Scope:** No UI-based recovery/restore is provided.

### 3.8 Audit Trail Visibility
- **User Goal:** Review a human-readable history of changes for accountability.
- **User Role(s):** HR Manager, Super Admin.
- **UI Journey:** User navigates to an Employee Profile and clicks "View Change History". A table displays: `Date/Time`, `User`, and `Description of Change`.
- **Success Criteria:** 
    - **Human-Readable Format:** Descriptions must be clear, e.g., "Address 'Home' updated: City changed from 'London' to 'Paris'".
    - Audit logs are read-only.

## 4. Business Process Flows

### 4.1 Onboarding & Access Flow
```mermaid
graph TD
    A[Public Onboard Page] --> B[Enter Org & Admin Details]
    B --> C{Slug Available?}
    C -- No --> B
    C -- Yes --> D[Create Org & SuperAdmin]
    D --> E[Login with Credentials]
    E --> F[Generate JWT with Tenant Context]
```

### 4.2 Data Modification with Auditing
```mermaid
sequenceDiagram
    participant User
    participant API
    participant AuditInterceptor
    participant DB

    User->>API: Update Employee Profile
    API->>API: Validate Tenant & Permissions
    API->>DB: SaveChangesAsync()
    DB->>AuditInterceptor: Intercept Save
    AuditInterceptor->>AuditInterceptor: Detect Changes (Old vs New)
    AuditInterceptor->>DB: Insert AuditLog Record
    DB-->>API: Success
    API-->>User: Profile Updated (Human-Readable Log Created)
```

## 5. Non-Functional Requirements
- **Data Isolation:** Mandatory Row-Level Security (simulated via global filters) using `OrganizationId`.
- **Audit Persistence:** Audit logs are immutable and cannot be deleted or modified through the UI.
- **Data Integrity:** Database constraints ensure that an `OrganizationId` is present on all tenant-specific records.
