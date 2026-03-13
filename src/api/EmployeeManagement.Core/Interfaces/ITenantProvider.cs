using System;

namespace EmployeeManagement.Core.Interfaces
{
    public interface ITenantProvider
    {
        Guid GetTenantId();
        Guid GetUserId();
    }
}
