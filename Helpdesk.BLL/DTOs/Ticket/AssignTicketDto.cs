using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Ticket
{
    public class AssignTicketDto
    {
        [Required]
        public string AssignedToId { get; set; }
            = string.Empty;
    }
}