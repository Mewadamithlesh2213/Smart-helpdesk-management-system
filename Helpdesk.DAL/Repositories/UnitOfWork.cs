
using Helpdesk.DAL.Data;
using Helpdesk.DAL.Entities;
using Helpdesk.DAL.Interfaces;

namespace Helpdesk.DAL.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;

        private IGenericRepository<Ticket>? _tickets;

        private IGenericRepository<Category>? _categories;

        private IGenericRepository<TicketComment>? _ticketComments;

        private IGenericRepository<TicketHistory>? _ticketHistories;

        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;
        }

        public IGenericRepository<Ticket> Tickets
            => _tickets ??= new GenericRepository<Ticket>(_context);

        public IGenericRepository<Category> Categories
            => _categories ??= new GenericRepository<Category>(_context);

        public IGenericRepository<TicketComment> TicketComments
            => _ticketComments ??= new GenericRepository<TicketComment>(_context);

        public IGenericRepository<TicketHistory> TicketHistories
            => _ticketHistories ??= new GenericRepository<TicketHistory>(_context);

        public async Task<int> SaveAsync()
        {
            return await _context.SaveChangesAsync();
        }
    }
}
