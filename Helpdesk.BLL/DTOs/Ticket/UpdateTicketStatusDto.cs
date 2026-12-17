using Helpdesk.DAL.Enums;
using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Ticket
{
    public class UpdateTicketStatusDto
    {
        [Required]
        [EnumDataType(typeof(TicketStatus))]
        public TicketStatus? Status { get; set; }

        [MaxLength(1000)]
        public string? Remarks { get; set; }
    }
}