using Helpdesk.BLL.DTOs.Auth;
using Helpdesk.DAL.Entities;

namespace Helpdesk.BLL.Interfaces
{
    public interface IJwtTokenService
    {
        JwtTokenResult GenerateToken(
            ApplicationUser user,
            IEnumerable<string> roles);
    }
}