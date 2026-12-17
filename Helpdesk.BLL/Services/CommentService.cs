using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Comment;
using Helpdesk.BLL.Interfaces;
using Helpdesk.DAL.Entities;
using Helpdesk.DAL.Interfaces;
using Helpdesk.DAL.Enums;

namespace Helpdesk.BLL.Services
{
    public class CommentService : ICommentService
    {
        private readonly IUnitOfWork _unitOfWork;

        public CommentService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        // ADD COMMENT
        public async Task<CommentResponseDto?> AddAsync(
            int ticketId,
            CreateCommentDto dto,
            string userId,
            string role)
        {
            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(ticketId);

            if (ticket == null ||
                !CanAccessTicket(ticket, userId, role))
            {
                return null;
            }

            if (ticket.Status == TicketStatus.Closed)
            {
                throw new ArgumentException(
                    "Cannot comment on a closed ticket.");
            }

            if (string.IsNullOrWhiteSpace(dto.Comment) ||
                dto.Comment.Trim().Length > 2000)
            {
                throw new ArgumentException(
                    "Invalid comment.");
            }

            var comment = new TicketComment
            {
                TicketId = ticketId,
                Comment = dto.Comment.Trim(),
                UserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            await _unitOfWork.TicketComments
                .AddAsync(comment);

            await _unitOfWork.SaveAsync();

            return MapToDto(comment);
        }

        // GET ALL COMMENTS
        public async Task<IEnumerable<CommentResponseDto>?>
            GetAllAsync(
                int ticketId,
                string userId,
                string role)
        {
            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(ticketId);

            if (ticket == null ||
                !CanAccessTicket(ticket, userId, role))
            {
                return null;
            }

            var comments = await _unitOfWork.TicketComments
                .FindAsync(c => c.TicketId == ticketId);

            return comments
                .OrderBy(c => c.CreatedAt)
                .Select(MapToDto)
                .ToList();
        }

        // ROLE-BASED ACCESS
        private static bool CanAccessTicket(
            Ticket ticket,
            string userId,
            string role)
        {
            return role switch
            {
                AppRoles.Admin => true,

                AppRoles.SupportAgent =>
                    ticket.AssignedToId == userId,

                AppRoles.User =>
                    ticket.CreatedById == userId,

                _ => false
            };
        }

        // DTO MAPPING
        private static CommentResponseDto MapToDto(
            TicketComment comment)
        {
            return new CommentResponseDto
            {
                Id = comment.Id,
                TicketId = comment.TicketId,
                Comment = comment.Comment,
                UserId = comment.UserId,
                CreatedAt = comment.CreatedAt
            };
        }
    }
}