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
            var user = _httpContextAccessor.HttpContext?.User;
            var claimValue = user?.FindFirst("org_id")?.Value;
            
            if (Guid.TryParse(claimValue, out var tenantId))
            {
                return tenantId;
            }

            return Guid.Empty;
        }

        public Guid GetUserId()
        {
            var claimValue = _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (Guid.TryParse(claimValue, out var userId))
            {
                return userId;
            }

            return Guid.Empty;
        }
    }
}
