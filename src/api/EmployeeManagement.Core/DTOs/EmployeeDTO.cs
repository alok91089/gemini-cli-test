using System;
using System.Collections.Generic;

namespace EmployeeManagement.Core.DTOs
{
    public class EmployeeDTO
    {
        public Guid? Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public DateTime DOB { get; set; }
        public string Gender { get; set; } = string.Empty;
        public string? Notes { get; set; }
        public List<AddressDTO> Addresses { get; set; } = new List<AddressDTO>();
    }
}
