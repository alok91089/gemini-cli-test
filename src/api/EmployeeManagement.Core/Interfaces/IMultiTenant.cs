using System;

namespace EmployeeManagement.Core.Interfaces
{
    public interface IMultiTenant
    {
        Guid OrganizationId { get; set; }
    }
}
