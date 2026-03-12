using System;
using System.Security.Claims;
using EmployeeManagement.Core.Interfaces;
using Microsoft.AspNetCore.Http;

namespace EmployeeManagement.Infrastructure.Services
{
    public class TenantProvider : ITenantProvider
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public TenantProvider(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public Guid GetTenantId()
        {
            var claimValue = _httpContextAccessor.HttpContext?.User?.FindFirst("org_id")?.Value;
            
            if (Guid.TryParse(claimValue, out var tenantId))
            {
                return tenantId;
            }

            return Guid.Empty;
        }
    }
}
