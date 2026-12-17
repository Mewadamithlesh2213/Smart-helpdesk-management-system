using Helpdesk.BLL.Constants;
using Microsoft.AspNetCore.Identity;

namespace Helpdesk.API.Seeders
{
    public static class RoleSeeder
    {
        public static async Task SeedRolesAsync(
            RoleManager<IdentityRole> roleManager)
        {
            string[] roles =
            {
                AppRoles.Admin,
                AppRoles.SupportAgent,
                AppRoles.User
            };

            foreach (string role in roles)
            {
                bool roleExists =
                    await roleManager.RoleExistsAsync(role);

                if (!roleExists)
                {
                    var result = await roleManager.CreateAsync(
                        new IdentityRole(role)
                    );

                    if (!result.Succeeded)
                    {
                        var errors = string.Join(", ",
                            result.Errors.Select(e => e.Description));

                        throw new InvalidOperationException(
                            $"Failed to create role {role}: {errors}"
                        );
                    }
                }
            }
        }
    }
}