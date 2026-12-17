
using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Ticket;
using Helpdesk.BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Helpdesk.API.Controllers
{
    [ApiController]
    [Route("api/tickets")]
    [Authorize(Roles = AppRoles.Admin + "," +
                       AppRoles.SupportAgent + "," +
                       AppRoles.User)]
    public class TicketsController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketsController(
            ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        // CREATE TICKET
        [HttpPost]
        [Authorize(Roles = AppRoles.User)]
        public async Task<IActionResult> Create(
            [FromBody] CreateTicketDto dto)
        {
            var userId = GetCurrentUserId();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            try
            {
                var ticket = await _ticketService
                    .CreateAsync(dto, userId);

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = ticket.Id },
                    ticket);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // GET ALL TICKETS
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            var tickets = await _ticketService
                .GetAllAsync(userId, role);

            return Ok(tickets);
        }

        // GET TICKET BY ID
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            var ticket = await _ticketService
                .GetByIdAsync(id, userId, role);

            if (ticket == null)
            {
                return NotFound(new
                {
                    message = "Ticket not found."
                });
            }

            return Ok(ticket);
        }

        // UPDATE TICKET
        [HttpPut("{id:int}")]
        [Authorize(Roles = AppRoles.Admin + "," +
                           AppRoles.User)]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] UpdateTicketDto dto)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            try
            {
                var updated = await _ticketService
                    .UpdateAsync(id, dto, userId, role);

                if (!updated)
                {
                    return NotFound(new
                    {
                        message = "Ticket not found."
                    });
                }

                return NoContent();
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // ASSIGN TICKET
        [HttpPatch("{id:int}/assign")]
        [Authorize(Roles = AppRoles.Admin)]
        public async Task<IActionResult> AssignTicket(
            int id,
            [FromBody] AssignTicketDto dto)
        {
            var adminId = GetCurrentUserId();

            if (string.IsNullOrWhiteSpace(adminId))
            {
                return Unauthorized();
            }

            try
            {
                var assigned = await _ticketService
                    .AssignTicketAsync(id, dto, adminId);

                if (!assigned)
                {
                    return NotFound(new
                    {
                        message = "Ticket not found."
                    });
                }

                return NoContent();
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // UPDATE TICKET STATUS
        [HttpPatch("{id:int}/status")]
        [Authorize(Roles = AppRoles.Admin + "," +
                           AppRoles.SupportAgent)]
        public async Task<IActionResult> UpdateStatus(
            int id,
            [FromBody] UpdateTicketStatusDto dto)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            try
            {
                var updated = await _ticketService
                    .UpdateTicketStatusAsync(
                        id, dto, userId, role);

                if (!updated)
                {
                    return NotFound(new
                    {
                        message = "Ticket not found."
                    });
                }

                return NoContent();
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }
        // FILTER, SEARCH AND PAGINATION
        [HttpGet("filter")]
        public async Task<IActionResult> GetFiltered(
            [FromQuery] TicketFilterDto filter)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            try
            {
                var result = await _ticketService
                    .GetFilteredAsync(filter, userId, role);

                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }
        // GET TICKET HISTORY
        [HttpGet("{id:int}/history")]
        public async Task<IActionResult> GetHistory(
            int id)
        {
            var userId = GetCurrentUserId();
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            var history = await _ticketService
                .GetTicketHistoryAsync(id, userId, role);

            if (history == null)
            {
                return NotFound(new
                {
                    message = "Ticket not found."
                });
            }

            return Ok(history);
        }

        // GET CURRENT USER ID
        private string GetCurrentUserId()
        {
            return User.FindFirst("sub")?.Value
                ?? string.Empty;
        }

        // GET CURRENT USER ROLE
        private string GetCurrentUserRole()
        {
            if (User.IsInRole(AppRoles.Admin))
            {
                return AppRoles.Admin;
            }

            if (User.IsInRole(AppRoles.SupportAgent))
            {
                return AppRoles.SupportAgent;
            }

            if (User.IsInRole(AppRoles.User))
            {
                return AppRoles.User;
            }

            return string.Empty;
        }
    }
}
