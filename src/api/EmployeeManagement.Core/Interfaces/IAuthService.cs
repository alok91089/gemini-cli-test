using System.Threading.Tasks;
using EmployeeManagement.Core.DTOs;

namespace EmployeeManagement.Core.Interfaces
{
    public interface IAuthService
    {
        Task<string?> LoginAsync(LoginRequest request);
    }
}
