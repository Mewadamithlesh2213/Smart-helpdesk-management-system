namespace Helpdesk.BLL.DTOs.Ticket
{
    public class PagedTicketResponseDto
    {
        public int PageNumber { get; set; }

        public int PageSize { get; set; }

        public int TotalRecords { get; set; }

        public int TotalPages { get; set; }

        public List<TicketResponseDto> Items { get; set; }
            = new();
    }
}