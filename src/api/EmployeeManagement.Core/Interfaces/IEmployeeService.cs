using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using EmployeeManagement.Core.DTOs;

namespace EmployeeManagement.Core.Interfaces
{
    public interface IEmployeeService
    {
        Task<IEnumerable<EmployeeDTO>> SearchEmployeesAsync(string? searchTerm);
        Task<EmployeeDTO?> GetEmployeeByIdAsync(Guid id);
        Task<EmployeeDTO> CreateEmployeeAsync(EmployeeDTO employeeDto);
        Task<EmployeeDTO?> UpdateEmployeeAsync(Guid id, EmployeeDTO employeeDto);
        Task<bool> SoftDeleteEmployeeAsync(Guid id);
    }
}
