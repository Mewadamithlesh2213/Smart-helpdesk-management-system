using Helpdesk.BLL.DTOs.Comment;

namespace Helpdesk.BLL.Interfaces
{
    public interface ICommentService
    {
        Task<CommentResponseDto?> AddAsync(
            int ticketId,
            CreateCommentDto dto,
            string userId,
            string role);

        Task<IEnumerable<CommentResponseDto>?> GetAllAsync(
            int ticketId,
            string userId,
            string role);
    }
}