using System;
using EmployeeManagement.Core.Interfaces;

namespace EmployeeManagement.Core.Entities
{
    public class Address : IMultiTenant
    {
        public Guid Id { get; set; }
        public Guid OrganizationId { get; set; } // Added for multi-tenant query filter
        public Guid EmployeeId { get; set; }
        public string Type { get; set; } = "Home"; // Home, Work, etc.
        public bool IsPrimary { get; set; } = false;
        public string Line1 { get; set; } = string.Empty;
        public string? Line2 { get; set; }
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
        public string Country { get; set; } = "USA";

        public Employee? Employee { get; set; }
    }
}
