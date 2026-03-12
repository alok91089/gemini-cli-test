using Microsoft.AspNetCore.Mvc;
using EmployeeManagement.Core.DTOs;
using EmployeeManagement.Core.Interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Authorization;
using System;
using System.Security.Claims;
using System.Linq;
using System.Threading.Tasks;

namespace EmployeeManagement.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var token = await _authService.LoginAsync(request);

            if (string.IsNullOrEmpty(token))
            {
                return Unauthorized(new { Message = "Invalid email or password." });
            }

            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true, // Should be true in production (requires HTTPS)
                SameSite = SameSiteMode.Strict,
                Expires = DateTime.UtcNow.AddHours(1)
            };

            Response.Cookies.Append("ems_auth_token", token, cookieOptions);

            return Ok(new { Message = "Logged in successfully." });
        }

        [Authorize]
        [HttpGet("profile")]
        public IActionResult GetProfile()
        {
            var user = User;
            var permissions = user.FindAll("permission").Select(c => c.Value).ToList();

            return Ok(new
            {
                Id = user.FindFirstValue(ClaimTypes.NameIdentifier),
                Email = user.FindFirstValue(ClaimTypes.Email),
                OrganizationId = user.FindFirstValue("org_id"),
                Role = user.FindFirstValue(ClaimTypes.Role),
                Permissions = permissions
            });
        }

        [HttpPost("logout")]
        public IActionResult Logout()
        {
            Response.Cookies.Delete("ems_auth_token");
            return Ok(new { Message = "Logged out successfully." });
        }
    }
}
