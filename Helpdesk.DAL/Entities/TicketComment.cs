
using System.ComponentModel.DataAnnotations;

namespace Helpdesk.DAL.Entities
{
    public class TicketComment
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(2000)]
        public string Comment { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        // Ticket Relationship
        public int TicketId { get; set; }

        public Ticket Ticket { get; set; } = null!;

        // User Relationship
        public string UserId { get; set; } = string.Empty;

        public ApplicationUser User { get; set; } = null!;
    }
}
