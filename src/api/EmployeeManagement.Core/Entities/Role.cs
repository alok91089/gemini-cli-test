using System;
using System.Collections.Generic;

namespace EmployeeManagement.Core.Entities
{
    public class Role
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        
        // Permissions stored as a JSON string array in DB
        public List<string> Permissions { get; set; } = new List<string>();

        public ICollection<User> Users { get; set; } = new List<User>();
    }
}
