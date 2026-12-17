namespace Helpdesk.BLL.DTOs.Comment
{
    public class CommentResponseDto
    {
        public int Id { get; set; }

        public int TicketId { get; set; }

        public string Comment { get; set; } = string.Empty;

        public string UserId { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}