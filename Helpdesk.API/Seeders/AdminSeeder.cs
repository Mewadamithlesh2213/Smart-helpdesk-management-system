using Helpdesk.BLL.Constants;
using Helpdesk.DAL.Data;
using Helpdesk.DAL.Entities;
using Microsoft.AspNetCore.Identity;

namespace Helpdesk.API.Seeders
{
    public static class AdminSeeder
    {
        public static async Task SeedAdminAsync(
            IServiceProvider services,
            IConfiguration configuration)
        {
            var email =
                configuration["AdminSeed:Email"]?.Trim();

            var password =
                configuration["AdminSeed:Password"];

            if (string.IsNullOrWhiteSpace(email) ||
                string.IsNullOrWhiteSpace(password))
            {
                return;
            }

            var userManager = services
                .GetRequiredService<UserManager<ApplicationUser>>();

            var context = services
                .GetRequiredService<ApplicationDbContext>();

            var existingUser =
                await userManager.FindByEmailAsync(email);

            if (existingUser != null)
            {
                if (!await userManager.IsInRoleAsync(
                    existingUser, AppRoles.Admin))
                {
                    throw new InvalidOperationException(
                        "Admin seed email belongs to a non-admin account.");
                }

                return;
            }

            await using var transaction =
                await context.Database.BeginTransactionAsync();

            var admin = new ApplicationUser
            {
                FullName = "System Administrator",
                Email = email,
                UserName = email,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            var createResult =
                await userManager.CreateAsync(admin, password);

            if (!createResult.Succeeded)
            {
                var errors = string.Join(", ",
                    createResult.Errors.Select(x => x.Description));

                throw new InvalidOperationException(
                    $"Admin creation failed: {errors}");
            }

            var roleResult =
                await userManager.AddToRoleAsync(
                    admin, AppRoles.Admin);

            if (!roleResult.Succeeded)
            {
                throw new InvalidOperationException(
                    "Admin role assignment failed.");
            }

            await transaction.CommitAsync();
        }
    }
}