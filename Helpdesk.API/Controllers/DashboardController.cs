using Helpdesk.BLL.Constants;
using Helpdesk.BLL.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Helpdesk.API.Controllers
{
    [ApiController]
    [Route("api/dashboard")]
    [Authorize(Roles = AppRoles.Admin + "," +
                       AppRoles.SupportAgent + "," +
                       AppRoles.User)]
    public class DashboardController : ControllerBase
    {
        private readonly DashboardService _dashboardService;

        public DashboardController(
            DashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                         ?? User.FindFirstValue("sub");

            if (string.IsNullOrWhiteSpace(userId))
                return Unauthorized();

            var role = User.IsInRole(AppRoles.Admin)
                ? AppRoles.Admin
                : User.IsInRole(AppRoles.SupportAgent)
                    ? AppRoles.SupportAgent
                    : AppRoles.User;

            var result = await _dashboardService
                .GetAsync(userId, role);

            return Ok(result);
        }
    }
}