using Helpdesk.DAL.Enums;
using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Ticket
{
    public class TicketFilterDto
    {
        [StringLength(200)]
        public string? Search { get; set; }

        public TicketStatus? Status { get; set; }

        public TicketPriority? Priority { get; set; }

        [Range(1, int.MaxValue)]
        public int? CategoryId { get; set; }

        [Range(1, 1000000)]
        public int PageNumber { get; set; } = 1;

        [Range(1, 100)]
        public int PageSize { get; set; } = 10;
    }
}