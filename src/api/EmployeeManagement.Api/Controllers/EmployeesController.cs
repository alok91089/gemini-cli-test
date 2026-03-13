using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using EmployeeManagement.Infrastructure.Data;
using EmployeeManagement.Core.DTOs;
using EmployeeManagement.Core.Interfaces;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Newtonsoft.Json;

namespace EmployeeManagement.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeesController : ControllerBase
    {
        private readonly IEmployeeService _employeeService;
        private readonly ApplicationDbContext _context;

        public EmployeesController(IEmployeeService employeeService, ApplicationDbContext context)
        {
            _employeeService = employeeService;
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> Search([FromQuery] string? name)
        {
            var employees = await _employeeService.SearchEmployeesAsync(name);
            return Ok(employees);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var employee = await _employeeService.GetEmployeeByIdAsync(id);
            if (employee == null) return NotFound();
            return Ok(employee);
        }

        [Authorize(Roles = "SuperAdmin,HR")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] EmployeeDTO employeeDto)
        {
            var employee = await _employeeService.CreateEmployeeAsync(employeeDto);
            return CreatedAtAction(nameof(GetById), new { id = employee.Id }, employee);
        }

        [Authorize(Roles = "SuperAdmin,HR")]
        [HttpPatch("{id}")]
        public async Task<IActionResult> Update(Guid id, [FromBody] EmployeeDTO employeeDto)
        {
            var employee = await _employeeService.UpdateEmployeeAsync(id, employeeDto);
            if (employee == null) return NotFound();
            return Ok(employee);
        }

        [Authorize(Roles = "SuperAdmin,HR")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var success = await _employeeService.SoftDeleteEmployeeAsync(id);
            if (!success) return NotFound();
            return NoContent();
        }

        [Authorize(Roles = "SuperAdmin,HR")]
        [HttpGet("{id}/audit")]
        public async Task<IActionResult> GetAuditLogs(Guid id)
        {
            // The EntityId in AuditLogs is stored as a JSON string: {"Id":"..."} or {"EmployeeId":"...", "Id":"..."} for addresses
            var entityIdJson = JsonConvert.SerializeObject(new { Id = id });
            
            // We also want to find addresses associated with this employee
            // In our system, addresses have EmployeeId
            var addressEntityIdPattern = $"\"EmployeeId\":\"{id}\"";

            var logs = await _context.AuditLogs
                .Where(l => (l.EntityName == "Employee" && l.EntityId == entityIdJson) || 
                            (l.EntityName == "Address" && l.EntityId.Contains(addressEntityIdPattern)))
                .OrderByDescending(l => l.Timestamp)
                .ToListAsync();

            return Ok(logs);
        }
    }
}
