namespace Helpdesk.BLL.DTOs.Ticket
{
    public class TicketHistoryResponseDto
    {
        public int Id { get; set; }

        public int TicketId { get; set; }

        public string? OldStatus { get; set; }

        public string NewStatus { get; set; }
            = string.Empty;

        public string? Remarks { get; set; }

        public string ChangedById { get; set; }
            = string.Empty;

        public DateTime ChangedAt { get; set; }
    }
}