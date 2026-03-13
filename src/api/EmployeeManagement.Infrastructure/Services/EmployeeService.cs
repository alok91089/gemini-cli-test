using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using EmployeeManagement.Core.DTOs;
using EmployeeManagement.Core.Entities;
using EmployeeManagement.Core.Interfaces;
using EmployeeManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagement.Infrastructure.Services
{
    public class EmployeeService : IEmployeeService
    {
        private readonly ApplicationDbContext _context;
        private readonly ITenantProvider _tenantProvider;

        public EmployeeService(ApplicationDbContext context, ITenantProvider tenantProvider)
        {
            _context = context;
            _tenantProvider = tenantProvider;
        }

        public async Task<IEnumerable<EmployeeDTO>> SearchEmployeesAsync(string? searchTerm)
        {
            var orgId = _tenantProvider.GetTenantId();
            var query = _context.Employees
                .IgnoreQueryFilters()
                .Include(e => e.Addresses)
                .Where(e => e.OrganizationId == orgId && !e.IsDeleted);

            if (!string.IsNullOrEmpty(searchTerm))
            {
                query = query.Where(e => e.FirstName.Contains(searchTerm) || e.LastName.Contains(searchTerm));
            }

            var employees = await query.ToListAsync();
            return employees.Select(MapToDto);
        }

        public async Task<EmployeeDTO?> GetEmployeeByIdAsync(Guid id)
        {
            var orgId = _tenantProvider.GetTenantId();
            var employee = await _context.Employees
                .IgnoreQueryFilters()
                .Include(e => e.Addresses)
                .FirstOrDefaultAsync(e => e.Id == id && e.OrganizationId == orgId && !e.IsDeleted);

            return employee == null ? null : MapToDto(employee);
        }

        public async Task<EmployeeDTO> CreateEmployeeAsync(EmployeeDTO employeeDto)
        {
            if (employeeDto.DOB > DateTime.UtcNow)
            {
                throw new ArgumentException("Date of Birth cannot be in the future.");
            }

            var orgId = _tenantProvider.GetTenantId();
            var employee = new Employee
            {
                Id = Guid.NewGuid(),
                OrganizationId = orgId,
                FirstName = employeeDto.FirstName,
                LastName = employeeDto.LastName,
                DOB = employeeDto.DOB,
                Gender = employeeDto.Gender,
                Notes = employeeDto.Notes,
                Addresses = employeeDto.Addresses.Select(a => new Address
                {
                    Id = Guid.NewGuid(),
                    OrganizationId = orgId,
                    Type = a.Type,
                    IsPrimary = a.IsPrimary,
                    Line1 = a.Line1,
                    Line2 = a.Line2,
                    City = a.City,
                    State = a.State,
                    PostalCode = a.PostalCode,
                    Country = a.Country
                }).ToList()
            };

            await _context.Employees.AddAsync(employee);
            await _context.SaveChangesAsync();

            return MapToDto(employee);
        }

        public async Task<EmployeeDTO?> UpdateEmployeeAsync(Guid id, EmployeeDTO employeeDto)
        {
            var orgId = _tenantProvider.GetTenantId();
            var employee = await _context.Employees
                .IgnoreQueryFilters()
                .Include(e => e.Addresses)
                .FirstOrDefaultAsync(e => e.Id == id && e.OrganizationId == orgId && !e.IsDeleted);

            if (employee == null) return null;

            employee.FirstName = employeeDto.FirstName;
            employee.LastName = employeeDto.LastName;
            employee.DOB = employeeDto.DOB;
            employee.Gender = employeeDto.Gender;
            employee.Notes = employeeDto.Notes;

            // Simple address update logic: remove existing and re-add from DTO
            _context.Addresses.RemoveRange(employee.Addresses);
            
            employee.Addresses = employeeDto.Addresses.Select(a => new Address
            {
                Id = Guid.NewGuid(),
                OrganizationId = orgId,
                EmployeeId = employee.Id,
                Type = a.Type,
                IsPrimary = a.IsPrimary,
                Line1 = a.Line1,
                Line2 = a.Line2,
                City = a.City,
                State = a.State,
                PostalCode = a.PostalCode,
                Country = a.Country
            }).ToList();

            await _context.SaveChangesAsync();
            return MapToDto(employee);
        }

        public async Task<bool> SoftDeleteEmployeeAsync(Guid id)
        {
            var orgId = _tenantProvider.GetTenantId();
            var employee = await _context.Employees
                .IgnoreQueryFilters()
                .FirstOrDefaultAsync(e => e.Id == id && e.OrganizationId == orgId);

            if (employee == null) return false;

            employee.IsDeleted = true;
            await _context.SaveChangesAsync();
            return true;
        }

        private static EmployeeDTO MapToDto(Employee employee)
        {
            return new EmployeeDTO
            {
                Id = employee.Id,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                DOB = employee.DOB,
                Gender = employee.Gender,
                Notes = employee.Notes,
                Addresses = employee.Addresses.Select(a => new AddressDTO
                {
                    Id = a.Id,
                    Type = a.Type,
                    IsPrimary = a.IsPrimary,
                    Line1 = a.Line1,
                    Line2 = a.Line2,
                    City = a.City,
                    State = a.State,
                    PostalCode = a.PostalCode,
                    Country = a.Country
                }).ToList()
            };
        }
    }
}
