using Helpdesk.BLL.DTOs.Ticket;

namespace Helpdesk.BLL.Interfaces
{
    public interface ITicketService
    {
        Task<TicketResponseDto> CreateAsync(
            CreateTicketDto dto,
            string userId);

        Task<IEnumerable<TicketResponseDto>> GetAllAsync(
            string userId,
            string role);

        Task<TicketResponseDto?> GetByIdAsync(
            int id,
            string userId,
            string role);

        Task<bool> UpdateAsync(
            int id,
            UpdateTicketDto dto,
            string userId,
            string role);

        Task<bool> AssignTicketAsync(
            int id,
            AssignTicketDto dto,
            string adminId);

        Task<bool> UpdateTicketStatusAsync(
            int id,
            UpdateTicketStatusDto dto,
            string userId,
            string role);

        Task<List<TicketHistoryResponseDto>?>
            GetTicketHistoryAsync(
                int id,
                string userId,
                string role);
        Task<PagedTicketResponseDto> GetFilteredAsync(
    TicketFilterDto filter,
    string userId,
    string role);
    }
}