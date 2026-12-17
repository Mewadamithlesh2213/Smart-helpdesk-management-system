
using Helpdesk.DAL.Enums;
using System.ComponentModel.DataAnnotations;

namespace Helpdesk.DAL.Entities
{
    public class TicketHistory
    {
        public int Id { get; set; }

        public TicketStatus? OldStatus { get; set; }

        public TicketStatus NewStatus { get; set; }

        [MaxLength(1000)]
        public string? Remarks { get; set; }

        public DateTime ChangedAt { get; set; }
            = DateTime.UtcNow;

        // Ticket Relationship
        public int TicketId { get; set; }

        public Ticket Ticket { get; set; } = null!;

        // User Relationship
        public string ChangedById { get; set; }
            = string.Empty;

        public ApplicationUser ChangedBy { get; set; }
            = null!;
    }
}
