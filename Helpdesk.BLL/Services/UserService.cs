using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Users;
using Helpdesk.BLL.Interfaces;
using Helpdesk.DAL.Data;
using Helpdesk.DAL.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Data;

namespace Helpdesk.BLL.Services
{
    public class UserService : IUserService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly ApplicationDbContext _context;

        public UserService(
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager,
            ApplicationDbContext context)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _context = context;
        }

        // 1. Get All Users
        public async Task<IEnumerable<UserResponseDto>> GetAllAsync()
        {
            var users = await _userManager.Users
                .OrderByDescending(u => u.CreatedAt)
                .ToListAsync();

            var response = new List<UserResponseDto>();

            foreach (var user in users)
            {
                response.Add(await MapToDtoAsync(user));
            }

            return response;
        }

        // 2. Get User By ID
        public async Task<UserResponseDto?> GetByIdAsync(string id)
        {
            var user = await _userManager.FindByIdAsync(id);

            if (user == null)
                return null;

            return await MapToDtoAsync(user);
        }

        // 3. Change User Role
        public async Task<bool> ChangeRoleAsync(
            string id,
            ChangeUserRoleDto dto,
            string currentUserId)
        {
            var allowedRoles = new[]
            {
                AppRoles.Admin,
                AppRoles.SupportAgent,
                AppRoles.User
            };

            var role = allowedRoles.FirstOrDefault(r =>
                string.Equals(
                    r,
                    dto.Role.Trim(),
                    StringComparison.OrdinalIgnoreCase));

            if (role == null)
                throw new ArgumentException("Invalid role.");

            if (!await _roleManager.RoleExistsAsync(role))
                throw new InvalidOperationException(
                    "Role does not exist.");

            if (id == currentUserId)
                throw new ArgumentException(
                    "You cannot change your own role.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var user = await _userManager.FindByIdAsync(id);

            if (user == null)
                return false;

            var currentRoles =
                await _userManager.GetRolesAsync(user);

            if (currentRoles.Count == 1 &&
                currentRoles.Contains(role))
            {
                await transaction.CommitAsync();
                return true;
            }

            if (user.IsActive &&
                currentRoles.Contains(AppRoles.Admin) &&
                role != AppRoles.Admin)
            {
                await EnsureAnotherActiveAdminAsync(id);
            }

            if (currentRoles.Count > 0)
            {
                var removeResult =
                    await _userManager.RemoveFromRolesAsync(
                        user, currentRoles);

                EnsureSuccess(removeResult);
            }

            var addResult =
                await _userManager.AddToRoleAsync(user, role);

            EnsureSuccess(addResult);

            var stampResult =
                await _userManager.UpdateSecurityStampAsync(user);

            EnsureSuccess(stampResult);

            await transaction.CommitAsync();

            return true;
        }

        // 4. Activate or Deactivate User
        public async Task<bool> UpdateStatusAsync(
            string id,
            UpdateUserStatusDto dto,
            string currentUserId)
        {
            if (!dto.IsActive.HasValue)
                throw new ArgumentException(
                    "IsActive is required.");

            if (id == currentUserId && !dto.IsActive.Value)
                throw new ArgumentException(
                    "You cannot deactivate your own account.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            var user = await _userManager.FindByIdAsync(id);

            if (user == null)
                return false;

            if (user.IsActive == dto.IsActive.Value)
            {
                await transaction.CommitAsync();
                return true;
            }

            if (user.IsActive &&
                !dto.IsActive.Value &&
                await _userManager.IsInRoleAsync(
                    user, AppRoles.Admin))
            {
                await EnsureAnotherActiveAdminAsync(id);
            }

            user.IsActive = dto.IsActive.Value;

            var result =
                await _userManager.UpdateAsync(user);

            EnsureSuccess(result);

            var stampResult =
                await _userManager.UpdateSecurityStampAsync(user);

            EnsureSuccess(stampResult);

            await transaction.CommitAsync();

            return true;
        }

        // 5. Get Active Support Agents
        public async Task<IEnumerable<UserResponseDto>>
            GetSupportAgentsAsync()
        {
            var users =
                await _userManager.GetUsersInRoleAsync(
                    AppRoles.SupportAgent);

            var response = new List<UserResponseDto>();

            foreach (var user in users.Where(u => u.IsActive))
            {
                response.Add(await MapToDtoAsync(user));
            }

            return response;
        }

        // 6. Protect Last Active Admin
        private async Task EnsureAnotherActiveAdminAsync(
            string userId)
        {
            var admins =
                await _userManager.GetUsersInRoleAsync(
                    AppRoles.Admin);

            var anotherAdminExists = admins.Any(a =>
                a.Id != userId && a.IsActive);

            if (!anotherAdminExists)
            {
                throw new InvalidOperationException(
                    "At least one active Admin must remain.");
            }
        }

        // 7. Check Identity Operation Result
        private static void EnsureSuccess(IdentityResult result)
        {
            if (!result.Succeeded)
            {
                var errors = string.Join(", ",
                    result.Errors.Select(e => e.Description));

                throw new InvalidOperationException(errors);
            }
        }

        // 8. Entity to DTO Mapping
        private async Task<UserResponseDto> MapToDtoAsync(
            ApplicationUser user)
        {
            var roles =
                await _userManager.GetRolesAsync(user);

            return new UserResponseDto
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email ?? string.Empty,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                Roles = roles.ToList()
            };
        }
    }
}