using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Users;
using Helpdesk.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;

namespace Helpdesk.API.Controllers
{
    [ApiController]
    [Route("api/users")]
    [Authorize(Roles = AppRoles.Admin)]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        // 1. Get All Users
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _userService.GetAllAsync();

            return Ok(users);
        }

        // 2. Get User By ID
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(string id)
        {
            var user = await _userService.GetByIdAsync(id);

            if (user == null)
                return NotFound();

            return Ok(user);
        }

        // 3. Change User Role
        [HttpPut("{id}/role")]
        public async Task<IActionResult> ChangeRole(
            string id,
            [FromBody] ChangeUserRoleDto dto)
        {
            var currentUserId = User.FindFirst(
                JwtRegisteredClaimNames.Sub)?.Value;

            if (string.IsNullOrWhiteSpace(currentUserId))
                return Unauthorized();

            try
            {
                var result = await _userService.ChangeRoleAsync(
                    id, dto, currentUserId);

                if (!result)
                    return NotFound();

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return Problem(
                    detail: ex.Message,
                    statusCode: StatusCodes.Status400BadRequest);
            }
            catch (InvalidOperationException ex)
                when (ex.Message ==
                    "At least one active Admin must remain.")
            {
                return Problem(
                    detail: ex.Message,
                    statusCode: StatusCodes.Status409Conflict);
            }
        }

        // 4. Activate or Deactivate User
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(
            string id,
            [FromBody] UpdateUserStatusDto dto)
        {
            var currentUserId = User.FindFirst(
                JwtRegisteredClaimNames.Sub)?.Value;

            if (string.IsNullOrWhiteSpace(currentUserId))
                return Unauthorized();

            try
            {
                var result = await _userService.UpdateStatusAsync(
                    id, dto, currentUserId);

                if (!result)
                    return NotFound();

                return NoContent();
            }
            catch (ArgumentException ex)
            {
                return Problem(
                    detail: ex.Message,
                    statusCode: StatusCodes.Status400BadRequest);
            }
            catch (InvalidOperationException ex)
                when (ex.Message ==
                    "At least one active Admin must remain.")
            {
                return Problem(
                    detail: ex.Message,
                    statusCode: StatusCodes.Status409Conflict);
            }
        }

        // 5. Get Active Support Agents
        [HttpGet("support-agents")]
        public async Task<IActionResult> GetSupportAgents()
        {
            var agents =
                await _userService.GetSupportAgentsAsync();

            return Ok(agents);
        }
    }
}