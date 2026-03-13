# Test Plan - Employee Management System (EMS)

## 1. Introduction
This document outlines the end-to-end testing strategy for the Employee Management System. The goal is to ensure that all functional requirements in the PRD and Tech Spec are met, with a focus on multi-tenancy, RBAC, and data integrity (audit logs).

## 2. Test Scope
- **Multi-Tenancy:** Isolation of data between organizations.
- **Role-Based Access Control (RBAC):** Permissions for SuperAdmin, HR Manager, and Employee.
- **Employee Management:** CRUD operations, Soft Delete, and Search.
- **Audit Logs:** Capture of all changes (Create, Update, Delete).
- **UI/UX:** Consistency and usability of the web interface.

## 3. Test Scenarios

### 3.1 Onboarding & Authentication
- **TC-01: Successful Onboarding:** Create a new organization and admin.
- **TC-02: Invalid Onboarding:** Attempt onboarding without master key or with missing data.
- **TC-03: Login Success:** Authenticate with valid credentials.
- **TC-04: Login Failure:** Authenticate with invalid password or non-existent user.

### 3.2 Multi-Tenancy (Data Isolation)
- **TC-05: Tenant Isolation (List):** Ensure Admin A cannot see employees of Org B.
- **TC-06: Tenant Isolation (Direct Access):** Ensure Admin A cannot access Employee B's details via ID in URL.

### 3.3 Role-Based Access Control (RBAC)
- **TC-07: SuperAdmin Permissions:** Verify full access to all features.
- **TC-08: HR Manager Permissions:** Verify access to search, create, update, and audit logs.
- **TC-09: Employee Permissions (Restricted):** Verify Employee CANNOT create/delete employees or view other's audit logs.
- **TC-10: Employee Self-Service:** Verify Employee can update their own Notes and Address ONLY.

### 3.4 Employee Management
- **TC-11: Create Employee:** With multiple addresses and all demographic data.
- **TC-12: Update Employee:** Modify demographics and notes.
- **TC-13: Soft Delete:** Delete an employee and verify they don't appear in search but exist in DB.
- **TC-14: Search:** Search by Name and ID.

### 3.5 Audit Trail
- **TC-15: Audit Log Creation:** Verify logs are generated for Create, Update, and Delete.
- **TC-16: Audit Log Content:** Verify Old/New values are correctly captured.
- **TC-17: Audit Log Visibility:** Verify restricted access to audit logs.

### 3.6 Edge Cases & Validation
- **TC-18: Future DOB:** Attempt to set an employee's DOB in the future.
- **TC-19: Duplicate Organization Slug:** Attempt to onboard with an existing slug.
- **TC-20: Empty Mandatory Fields:** Attempt to create an employee with missing Name/DOB.

## 4. Testing Environment
- **Backend:** .NET 10 Web API
- **Frontend:** Angular
- **Database:** PostgreSQL (via Docker)

## 5. Success Criteria
- 100% pass rate for critical path (Onboarding, Login, CRUD, Multi-tenancy).
- All identified bugs are documented with clear reproduction steps.
- Audit logs correctly reflect every state change.
