using System;
using System.Collections.Generic;
using EmployeeManagement.Core.Interfaces;

namespace EmployeeManagement.Core.Entities
{
    public class Employee : IMultiTenant
    {
        public Guid Id { get; set; }
        public Guid OrganizationId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public DateTime DOB { get; set; }
        public string Gender { get; set; } = string.Empty;
        public string? Notes { get; set; }
        public bool IsDeleted { get; set; } = false;

        public Organization? Organization { get; set; }
        public ICollection<Address> Addresses { get; set; } = new List<Address>();
    }
}
