
using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Auth;
using Helpdesk.BLL.Exceptions;
using Helpdesk.BLL.Interfaces;
using Helpdesk.DAL.Data;
using Helpdesk.DAL.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.BLL.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser>
            _userManager;

        private readonly SignInManager<ApplicationUser>
            _signInManager;

        private readonly IJwtTokenService
            _jwtTokenService;

        private readonly ApplicationDbContext
            _context;

        public AuthService(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager,
            IJwtTokenService jwtTokenService,
            ApplicationDbContext context)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _jwtTokenService = jwtTokenService;
            _context = context;
        }

        // User Registration
        public async Task<AuthResponseDto> RegisterAsync(
            RegisterDto dto)
        {
            var email = dto.Email.Trim();

            // Check duplicate registration
            var existingUser = await _userManager
                .FindByEmailAsync(email);

            if (existingUser != null)
            {
                throw new DuplicateUserException();
            }

            // Begin database transaction
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            var user = new ApplicationUser
            {
                FullName = dto.FullName.Trim(),
                Email = email,
                UserName = email,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            IdentityResult result;

            // Create user and handle concurrent duplicate inserts
            try
            {
                result = await _userManager
                    .CreateAsync(user, dto.Password);
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is SqlException sqlEx
                    && (sqlEx.Number == 2601 ||
                        sqlEx.Number == 2627))
            {
                throw new DuplicateUserException(
                    "Registration could not be completed.",
                    ex);
            }

            // Classify Identity validation errors
            if (!result.Succeeded)
            {
                HandleRegistrationErrors(result);
            }

            // Assign default role
            var roleResult = await _userManager
                .AddToRoleAsync(user, AppRoles.User);

            if (!roleResult.Succeeded)
            {
                throw new InvalidOperationException(
                    "Default role assignment failed.");
            }

            // Generate common authentication response
            var response =
                await GenerateAuthResponseAsync(user);

            // Commit database transaction
            await transaction.CommitAsync();

            return response;
        }

        // User Login
        public async Task<AuthResponseDto> LoginAsync(
            LoginDto dto)
        {
            var email = dto.Email.Trim();

            var user = await _userManager
                .FindByEmailAsync(email);

            // Validate user and account status
            if (user == null || !user.IsActive)
            {
                throw new LoginFailedException();
            }

            // Verify password and account lockout
            var result = await _signInManager
                .CheckPasswordSignInAsync(
                    user,
                    dto.Password,
                    lockoutOnFailure: true);

            if (!result.Succeeded)
            {
                throw new LoginFailedException();
            }

            // MFA is not implemented in our current JWT flow
            if (await _userManager
                .GetTwoFactorEnabledAsync(user))
            {
                throw new LoginFailedException();
            }

            return await GenerateAuthResponseAsync(user);
        }

        // Classify registration errors
        private static void HandleRegistrationErrors(
            IdentityResult result)
        {
            var errors = result.Errors.ToList();

            // Handle duplicate email or username
            if (errors.Any(e =>
                e.Code == "DuplicateEmail" ||
                e.Code == "DuplicateUserName"))
            {
                throw new DuplicateUserException();
            }

            // Convert known errors into safe messages
            var validationErrors =
                new List<string>();

            foreach (var error in errors)
            {
                var message = error.Code switch
                {
                    "PasswordTooShort" =>
                        "Password must be at least 8 characters.",

                    "PasswordRequiresDigit" =>
                        "Password must contain a digit.",

                    "PasswordRequiresUpper" =>
                        "Password must contain an uppercase letter.",

                    "PasswordRequiresLower" =>
                        "Password must contain a lowercase letter.",

                    "PasswordRequiresNonAlphanumeric" =>
                        "Password must contain a special character.",

                    "PasswordRequiresUniqueChars" =>
                        "Password must contain at least 4 unique characters.",

                    "InvalidEmail" =>
                        "Invalid email address.",

                    "InvalidUserName" =>
                        "Email contains unsupported characters.",

                    _ => null
                };

                // Unknown Identity error
                if (message == null)
                {
                    throw new InvalidOperationException(
                        $"Unexpected registration error: {error.Code}");
                }

                validationErrors.Add(message);
            }

            if (validationErrors.Count == 0)
            {
                throw new InvalidOperationException(
                    "Registration failed unexpectedly.");
            }

            throw new RegistrationValidationException(
                validationErrors.Distinct());
        }

        // Common authentication response logic
        private async Task<AuthResponseDto>
            GenerateAuthResponseAsync(ApplicationUser user)
        {
            var roles = await _userManager
                .GetRolesAsync(user);

            // Prevent token issuance for roleless accounts
            if (roles.Count == 0)
            {
                throw new InvalidOperationException(
                    "User has no assigned roles.");
            }

            var tokenResult = _jwtTokenService
                .GenerateToken(user, roles);

            return new AuthResponseDto
            {
                UserId = user.Id,
                FullName = user.FullName,
                Email = user.Email ?? string.Empty,
                Roles = roles.ToList(),
                Token = tokenResult.Token,
                ExpiresAt = tokenResult.ExpiresAt
            };
        }
    }
}
