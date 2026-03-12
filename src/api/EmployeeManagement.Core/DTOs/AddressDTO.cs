using System;

namespace EmployeeManagement.Core.DTOs
{
    public class AddressDTO
    {
        public Guid? Id { get; set; }
        public string Type { get; set; } = "Home";
        public bool IsPrimary { get; set; }
        public string Line1 { get; set; } = string.Empty;
        public string? Line2 { get; set; }
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
        public string Country { get; set; } = "USA";
    }
}
