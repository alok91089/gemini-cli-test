using System;
using EmployeeManagement.Core.Interfaces;

namespace EmployeeManagement.Core.Entities
{
    public class User : IMultiTenant
    {
        public Guid Id { get; set; }
        public Guid OrganizationId { get; set; }
        public int RoleId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public bool IsDeleted { get; set; } = false;

        public Organization? Organization { get; set; }
        public Role? Role { get; set; }
    }
}
