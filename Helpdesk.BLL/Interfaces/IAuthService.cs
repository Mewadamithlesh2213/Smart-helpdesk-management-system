using Helpdesk.BLL.DTOs.Auth;

namespace Helpdesk.BLL.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponseDto> RegisterAsync(
            RegisterDto dto);

        Task<AuthResponseDto> LoginAsync(
            LoginDto dto);
    }
}