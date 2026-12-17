using Helpdesk.DAL.Enums;
using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Ticket
{
    public class UpdateTicketDto
    {
        [Required]
        [StringLength(200, MinimumLength = 3)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [StringLength(2000, MinimumLength = 10)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [EnumDataType(typeof(TicketPriority))]
        public TicketPriority? Priority { get; set; }

        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }
    }
}