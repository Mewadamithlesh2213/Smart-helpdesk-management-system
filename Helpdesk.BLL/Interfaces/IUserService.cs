using Helpdesk.BLL.DTOs.Users;

namespace Helpdesk.BLL.Interfaces
{
    public interface IUserService
    {
        Task<IEnumerable<UserResponseDto>> GetAllAsync();

        Task<UserResponseDto?> GetByIdAsync(string id);

        Task<bool> ChangeRoleAsync(
            string id,
            ChangeUserRoleDto dto,
            string currentUserId);

        Task<bool> UpdateStatusAsync(
            string id,
            UpdateUserStatusDto dto,
            string currentUserId);

        Task<IEnumerable<UserResponseDto>> GetSupportAgentsAsync();
    }
}