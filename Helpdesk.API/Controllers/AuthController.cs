using Helpdesk.BLL.DTOs.Auth;
using Helpdesk.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // Registration API
        [AllowAnonymous]
        [HttpPost("register")]
        [ResponseCache(NoStore = true,
            Location = ResponseCacheLocation.None)]
        [ProducesResponseType(typeof(AuthResponseDto), 201)]
        [ProducesResponseType(typeof(ProblemDetails), 400)]
        [ProducesResponseType(typeof(ProblemDetails), 409)]
        [ProducesResponseType(typeof(ProblemDetails), 500)]
        public async Task<ActionResult<AuthResponseDto>> Register(
            [FromBody] RegisterDto dto)
        {
            var response =
                await _authService.RegisterAsync(dto);

            return StatusCode(
                StatusCodes.Status201Created,
                response);
        }

        // Login API
        [AllowAnonymous]
        [HttpPost("login")]
        [ResponseCache(NoStore = true,
            Location = ResponseCacheLocation.None)]
        [ProducesResponseType(typeof(AuthResponseDto), 200)]
        [ProducesResponseType(typeof(ValidationProblemDetails), 400)]
        [ProducesResponseType(typeof(ProblemDetails), 401)]
        [ProducesResponseType(typeof(ProblemDetails), 500)]
        public async Task<ActionResult<AuthResponseDto>> Login(
            [FromBody] LoginDto dto)
        {
            var response =
                await _authService.LoginAsync(dto);

            return Ok(response);
        }
    }
}