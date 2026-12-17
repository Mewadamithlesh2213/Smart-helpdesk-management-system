using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Globalization;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Helpdesk.BLL.DTOs.Auth;
using Helpdesk.BLL.Interfaces;
using Helpdesk.BLL.Settings;
using Helpdesk.DAL.Entities;

namespace Helpdesk.BLL.Services
{
    public class JwtTokenService : IJwtTokenService
    {
        private readonly JwtSettings _jwtSettings;

        public JwtTokenService(
            IOptions<JwtSettings> options)
        {
            _jwtSettings = options.Value;
        }

        public JwtTokenResult GenerateToken(
            ApplicationUser user,
            IEnumerable<string> roles)
        {
            // 1. Calculate token lifetime
            var issuedAt = DateTime.UtcNow;

            var expiresAt = issuedAt.AddMinutes(
                _jwtSettings.ExpiryMinutes);

            // 2. Create JWT claims
            var claims = new List<Claim>
            {
                new Claim(
                    JwtRegisteredClaimNames.Sub,
                    user.Id),

                new Claim(
                    JwtRegisteredClaimNames.Email,
                    user.Email ?? string.Empty),

                new Claim(
                    "name",
                    user.FullName),

                new Claim(
                    JwtRegisteredClaimNames.Jti,
                    Guid.NewGuid().ToString()),
                new Claim("security_stamp", user.SecurityStamp ?? string.Empty),

                new Claim(
                    JwtRegisteredClaimNames.Iat,
                    new DateTimeOffset(issuedAt)
                        .ToUnixTimeSeconds()
                        .ToString(CultureInfo.InvariantCulture),
                    ClaimValueTypes.Integer64)
            };

            // 3. Add user roles
            foreach (var role in roles)
            {
                claims.Add(new Claim("role", role));
            }

            // 4. Create signing key
            var keyBytes = Convert.FromBase64String(
                _jwtSettings.Key);

            var securityKey =
                new SymmetricSecurityKey(keyBytes);

            // 5. Create signing credentials
            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);

            // 6. Create JWT security token
            var token = new JwtSecurityToken(
                issuer: _jwtSettings.Issuer,
                audience: _jwtSettings.Audience,
                claims: claims,
                notBefore: issuedAt,
                expires: expiresAt,
                signingCredentials: credentials);

            // 7. Generate final JWT string
            var tokenHandler =
                new JwtSecurityTokenHandler();

            var tokenString =
                tokenHandler.WriteToken(token);

            // 8. Return token result
            return new JwtTokenResult
            {
                Token = tokenString,
                ExpiresAt = token.ValidTo
            };
        }
    }
}