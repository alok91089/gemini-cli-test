# Testing & API Guide

## 🧪 Automated Testing

The project includes a PowerShell script to automate the entire testing lifecycle.

**Script Path:** `scripts/e2e-test.ps1`

**What it does:**
1.  **Onboards** a new Organization ("Automated Test Org").
2.  **Logs in** as the Super Admin.
3.  **Creates** a new Employee with addresses.
4.  **Verifies** the employee appears in the search list (proving tenant isolation works).
5.  **Checks** that audit logs were generated for the creation event.

**How to run:**
```powershell
./scripts/e2e-test.ps1
```

---

## 🖐 Manual Testing Guide

### 1. Prerequisites
Ensure the stack is running:
```bash
docker compose up --build
```

### 2. Onboard Organization
You must onboard an organization to get a Super Admin account.
**Endpoint:** `POST /api/admin/onboard`
**Header:** `X-Admin-Key: EMS_SUPER_SECRET_MASTER_KEY_2026`
**Body:**
```json
{
  "organizationName": "Manual Corp",
  "organizationSlug": "manual-corp",
  "adminEmail": "admin@manual.com",
  "adminPassword": "Password123!"
}
```

### 3. Login
**Endpoint:** `POST /api/auth/login`
**Body:**
```json
{
  "email": "admin@manual.com",
  "password": "Password123!"
}
```
*Note: This will set an HttpOnly cookie `ems_auth_token`.*

### 4. Manage Employees
**Search:** `GET /api/employees?name=John`
**Create:** `POST /api/employees`
```json
{
  "firstName": "Jane",
  "lastName": "Doe",
  "dob": "1995-01-01",
  "gender": "Female",
  "notes": "Manual test",
  "addresses": [
    {
      "type": "Work",
      "isPrimary": true,
      "line1": "123 Work St",
      "city": "Tech City",
      "state": "CA",
      "postalCode": "90210",
      "country": "USA"
    }
  ]
}
```

### 5. View Audit Logs
**Endpoint:** `GET /api/employees/{id}/audit`
*Requires `SuperAdmin` or `HR` role.*

---

## 🔍 API Reference

| Method | Endpoint | Description | Role Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/onboard` | Create new tenant & admin | System Key |
| `POST` | `/api/auth/login` | Authenticate user | Public |
| `GET` | `/api/auth/profile` | Get current user info | Any |
| `GET` | `/api/employees` | Search employees | Employee+ |
| `POST` | `/api/employees` | Create employee | HR+ |
| `PATCH` | `/api/employees/{id}` | Update employee | HR+ |
| `DELETE` | `/api/employees/{id}` | Soft delete employee | HR+ |
| `GET` | `/api/employees/{id}/audit` | View version history | HR+ |
