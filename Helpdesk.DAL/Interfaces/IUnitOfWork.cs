
using Helpdesk.DAL.Entities;

namespace Helpdesk.DAL.Interfaces
{
    public interface IUnitOfWork
    {
        IGenericRepository<Ticket> Tickets { get; }

        IGenericRepository<Category> Categories { get; }

        IGenericRepository<TicketComment> TicketComments { get; }

        IGenericRepository<TicketHistory> TicketHistories { get; }

        Task<int> SaveAsync();
    }
}
