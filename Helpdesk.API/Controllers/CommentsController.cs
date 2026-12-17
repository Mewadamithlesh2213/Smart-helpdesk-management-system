using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Comment;
using Helpdesk.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.API.Controllers
{
    [ApiController]
    [Route("api/tickets/{ticketId:int}/comments")]
    [Authorize(Roles = AppRoles.Admin + "," +
                       AppRoles.SupportAgent + "," +
                       AppRoles.User)]
    public class CommentsController : ControllerBase
    {
        private readonly ICommentService _commentService;

        public CommentsController(
            ICommentService commentService)
        {
            _commentService = commentService;
        }

        // ADD COMMENT
        [HttpPost]
        public async Task<IActionResult> Add(
            int ticketId,
            [FromBody] CreateCommentDto dto)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            try
            {
                var comment = await _commentService
                    .AddAsync(ticketId, dto, userId, role);

                if (comment == null)
                {
                    return NotFound(new
                    {
                        message = "Ticket not found."
                    });
                }

                return StatusCode(
                    StatusCodes.Status201Created,
                    comment);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // GET COMMENTS
        [HttpGet]
        public async Task<IActionResult> GetAll(
            int ticketId)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            var comments = await _commentService
                .GetAllAsync(ticketId, userId, role);

            if (comments == null)
            {
                return NotFound(new
                {
                    message = "Ticket not found."
                });
            }

            return Ok(comments);
        }

        private string GetCurrentUserId()
        {
            return User.FindFirst("sub")?.Value
                ?? string.Empty;
        }

        private string GetCurrentUserRole()
        {
            if (User.IsInRole(AppRoles.Admin))
                return AppRoles.Admin;

            if (User.IsInRole(AppRoles.SupportAgent))
                return AppRoles.SupportAgent;

            if (User.IsInRole(AppRoles.User))
                return AppRoles.User;

            return string.Empty;
        }
    }
}