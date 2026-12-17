using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Dashboard;
using Helpdesk.DAL.Data;
using Helpdesk.DAL.Entities;
using Helpdesk.DAL.Enums;
using Microsoft.EntityFrameworkCore;

namespace Helpdesk.BLL.Services
{
    public class DashboardService
    {
        private readonly ApplicationDbContext _context;

        public DashboardService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardResponseDto> GetAsync(
            string userId,
            string role)
        {
            IQueryable<Ticket> query =
                _context.Tickets.AsNoTracking();

            query = role switch
            {
                AppRoles.Admin => query,

                AppRoles.SupportAgent =>
                    query.Where(t => t.AssignedToId == userId),

                AppRoles.User =>
                    query.Where(t => t.CreatedById == userId),

                _ => query.Where(t => false)
            };

            var result = await query
                .GroupBy(t => 1)
                .Select(g => new DashboardResponseDto
                {
                    TotalTickets = g.Count(),

                    OpenTickets = g.Count(t =>
                        t.Status == TicketStatus.Open),

                    InProgressTickets = g.Count(t =>
                        t.Status == TicketStatus.InProgress),

                    OnHoldTickets = g.Count(t =>
                        t.Status == TicketStatus.OnHold),

                    ResolvedTickets = g.Count(t =>
                        t.Status == TicketStatus.Resolved),

                    ClosedTickets = g.Count(t =>
                        t.Status == TicketStatus.Closed),

                    ReopenedTickets = g.Count(t =>
                        t.Status == TicketStatus.Reopened),

                    CriticalTickets = g.Count(t =>
                        t.Priority == TicketPriority.Critical),

                    UnassignedTickets = g.Count(t =>
                        t.AssignedToId == null)
                })
                .FirstOrDefaultAsync();

            return result ?? new DashboardResponseDto();
        }
    }
}