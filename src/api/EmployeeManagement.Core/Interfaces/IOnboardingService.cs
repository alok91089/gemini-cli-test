using System.Threading.Tasks;
using EmployeeManagement.Core.DTOs;

namespace EmployeeManagement.Core.Interfaces
{
    public interface IOnboardingService
    {
        Task<bool> OnboardOrganizationAsync(OnboardingRequest request);
    }
}
