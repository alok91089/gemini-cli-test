using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using EmployeeManagement.Core.DTOs;
using EmployeeManagement.Core.Entities;
using EmployeeManagement.Core.Interfaces;
using EmployeeManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using BCrypt.Net;

namespace EmployeeManagement.Infrastructure.Services
{
    public class OnboardingService : IOnboardingService
    {
        private readonly ApplicationDbContext _context;

        public OnboardingService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> OnboardOrganizationAsync(OnboardingRequest request)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // Check if Organization slug already exists
                if (await _context.Organizations.AnyAsync(o => o.Slug == request.OrganizationSlug))
                    return false;

                // Ensure roles are seeded (simplification for onboarding flow)
                await SeedRolesAsync();

                var organization = new Organization
                {
                    Id = Guid.NewGuid(),
                    Name = request.OrganizationName,
                    Slug = request.OrganizationSlug
                };

                await _context.Organizations.AddAsync(organization);

                var superAdminRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "SuperAdmin");
                if (superAdminRole == null) throw new Exception("SuperAdmin role not found.");

                var user = new User
                {
                    Id = Guid.NewGuid(),
                    OrganizationId = organization.Id,
                    RoleId = superAdminRole.Id,
                    Email = request.AdminEmail,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.AdminPassword)
                };

                await _context.Users.AddAsync(user);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return true;
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                return false;
            }
        }

        private async Task SeedRolesAsync()
        {
            if (!await _context.Roles.AnyAsync())
            {
                var roles = new List<Role>
                {
                    new Role { Name = "SuperAdmin", Permissions = new List<string> { "*" } },
                    new Role { Name = "HR", Permissions = new List<string> { "employee:create", "employee:read", "employee:update", "employee:search", "audit:view" } },
                    new Role { Name = "Employee", Permissions = new List<string> { "employee:read_own", "employee:update_own_notes", "employee:update_own_address" } }
                };

                await _context.Roles.AddRangeAsync(roles);
                await _context.SaveChangesAsync();
            }
        }
    }
}
