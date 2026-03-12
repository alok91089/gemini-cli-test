using Microsoft.AspNetCore.Mvc;
using EmployeeManagement.Core.DTOs;
using EmployeeManagement.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using System.Threading.Tasks;

namespace EmployeeManagement.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly IOnboardingService _onboardingService;
        private readonly IConfiguration _configuration;

        public AdminController(IOnboardingService onboardingService, IConfiguration configuration)
        {
            _onboardingService = onboardingService;
            _configuration = configuration;
        }

        [HttpPost("onboard")]
        public async Task<IActionResult> Onboard([FromBody] OnboardingRequest request, [FromHeader(Name = "X-Admin-Key")] string adminKey)
        {
            var expectedKey = _configuration["AdminMasterKey"];
            
            if (string.IsNullOrEmpty(adminKey) || adminKey != expectedKey)
            {
                return Unauthorized("Invalid Admin Key.");
            }

            var success = await _onboardingService.OnboardOrganizationAsync(request);
            
            if (success)
            {
                return Ok(new { Message = "Organization onboarded successfully." });
            }

            return BadRequest("Onboarding failed. Organization slug might already exist.");
        }
    }
}
