
using Helpdesk.DAL.Enums;
using System.ComponentModel.DataAnnotations;

namespace Helpdesk.DAL.Entities
{
    public class Ticket
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        public TicketStatus Status { get; set; }
            = TicketStatus.Open;

        public TicketPriority Priority { get; set; }
            = TicketPriority.Medium;

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }

        public DateTime? ResolvedAt { get; set; }

        // Category Relationship
        public int CategoryId { get; set; }

        public Category Category { get; set; } = null!;

        // Ticket Creator Relationship
        public string CreatedById { get; set; } = string.Empty;

        public ApplicationUser CreatedBy { get; set; } = null!;

        // Assigned Support Agent Relationship
        public string? AssignedToId { get; set; }

        public ApplicationUser? AssignedTo { get; set; }


        // Ticket Comments
        public ICollection<TicketComment> Comments { get; set; }
            = new List<TicketComment>();

        // Ticket History
        public ICollection<TicketHistory> Histories { get; set; }
            = new List<TicketHistory>();

    }
}
