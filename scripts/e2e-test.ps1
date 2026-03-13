# Employee Management System - End-to-End Test Script
# This script verifies Onboarding, Login, Employee CRUD, and Audit functions.

$BaseUrl = "http://localhost:8081"
$AdminKey = "EMS_SUPER_SECRET_MASTER_KEY_2026"
$CookieFile = "test_cookies.txt"
$OnboardFile = "test_onboard.json"
$LoginFile = "test_login.json"
$EmployeeFile = "test_employee.json"

function Write-Step($msg) {
    Write-Host "`n>>> $msg" -ForegroundColor Cyan
}

try {
    # 1. Prepare Data
    Write-Step "Preparing test data..."
    $OnboardData = @{
        organizationName = "Automated Test Org"
        organizationSlug = "auto-test-$(Get-Random)"
        adminEmail = "tester@autotest.com"
        adminPassword = "Password123!"
    } | ConvertTo-Json
    $OnboardData | Out-File -FilePath $OnboardFile -Encoding utf8

    $LoginData = @{
        email = "tester@autotest.com"
        password = "Password123!"
    } | ConvertTo-Json
    $LoginData | Out-File -FilePath $LoginFile -Encoding utf8

    $EmployeeData = @{
        firstName = "Jane"
        lastName = "Smith"
        dob = "1985-10-20"
        gender = "Female"
        notes = "Automated test hire"
        addresses = @(
            @{
                type = "Home"
                line1 = "789 Test Road"
                city = "Austin"
                state = "TX"
                postalCode = "73301"
                country = "USA"
                isPrimary = $true
            }
        )
    } | ConvertTo-Json
    $EmployeeData | Out-File -FilePath $EmployeeFile -Encoding utf8

    # 2. Onboard Organization
    Write-Step "Step 1: Onboarding new organization..."
    $OnboardResult = curl.exe -s -X POST "$BaseUrl/api/admin/onboard" `
        -H "Content-Type: application/json" `
        -H "X-Admin-Key: $AdminKey" `
        -d "@$OnboardFile"
    Write-Host "Result: $OnboardResult"

    # 3. Login
    Write-Step "Step 2: Logging in..."
    $LoginResult = curl.exe -s -X POST "$BaseUrl/api/auth/login" `
        -H "Content-Type: application/json" `
        -d "@$LoginFile" `
        -c $CookieFile
    Write-Host "Result: $LoginResult"

    # 4. Create Employee
    Write-Step "Step 3: Creating employee..."
    $CreateResult = curl.exe -s -X POST "$BaseUrl/api/employees" `
        -H "Content-Type: application/json" `
        -b $CookieFile `
        -d "@$EmployeeFile"
    Write-Host "Result: $CreateResult"
    
    $EmployeeId = ($CreateResult | ConvertFrom-Json).id
    if (-not $EmployeeId) { throw "Failed to get Employee ID from creation result" }

    # 5. List Employees (Verify Multi-Tenancy / Scoping)
    Write-Step "Step 4: Verifying employee in list..."
    $ListResult = curl.exe -s -X GET "$BaseUrl/api/employees" -b $CookieFile
    $List = $ListResult | ConvertFrom-Json
    Write-Host "List Count: $($List.Count)"
    if ($List.Count -lt 1) { throw "Verification Failed: Employee list is empty!" }

    # 6. Check Audit Logs
    Write-Step "Step 5: Verifying audit logs..."
    $AuditResult = curl.exe -s -X GET "$BaseUrl/api/employees/$EmployeeId/audit" -b $CookieFile
    $Audit = $AuditResult | ConvertFrom-Json
    Write-Host "Audit Entries: $($Audit.Count)"
    if ($Audit.Count -lt 1) { throw "Verification Failed: Audit log is empty!" }

    Write-Host "`n[SUCCESS] End-to-end test completed successfully!" -ForegroundColor Green

} catch {
    Write-Host "`n[FAILURE] $($_.Exception.Message)" -ForegroundColor Red
    exit 1
} finally {
    # Cleanup
    Write-Step "Cleaning up temporary files..."
    if (Test-Path $OnboardFile) { Remove-Item $OnboardFile }
    if (Test-Path $LoginFile) { Remove-Item $LoginFile }
    if (Test-Path $EmployeeFile) { Remove-Item $EmployeeFile }
    if (Test-Path $CookieFile) { Remove-Item $CookieFile }
}
