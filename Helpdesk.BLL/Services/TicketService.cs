
using Helpdesk.BLL.Constants;
using Helpdesk.BLL.DTOs.Ticket;
using Helpdesk.BLL.Interfaces;
using Helpdesk.DAL.Entities;
using Helpdesk.DAL.Enums;
using Helpdesk.DAL.Interfaces;
using Microsoft.AspNetCore.Identity;
using Helpdesk.DAL.Data;
using Microsoft.EntityFrameworkCore;




namespace Helpdesk.BLL.Services
{
  
        public class TicketService : ITicketService
        {
            private readonly IUnitOfWork _unitOfWork;
            private readonly UserManager<ApplicationUser> _userManager;
            private readonly ApplicationDbContext _context;

            public TicketService(
                IUnitOfWork unitOfWork,
                UserManager<ApplicationUser> userManager,
                ApplicationDbContext context)
            {
                _unitOfWork = unitOfWork;
                _userManager = userManager;
                _context = context;
            }

            // CREATE TICKET
            public async Task<TicketResponseDto> CreateAsync(
            CreateTicketDto dto,
            string userId)
        {
            await ValidateCategoryAsync(dto.CategoryId);

            ValidateTicketDetails(
                dto.Title,
                dto.Description,
                dto.Priority);

            var ticket = new Ticket
            {
                Title = dto.Title.Trim(),
                Description = dto.Description.Trim(),
                Priority = dto.Priority,
                Status = TicketStatus.Open,
                CategoryId = dto.CategoryId,
                CreatedById = userId,
                AssignedToId = null,
                CreatedAt = DateTime.UtcNow
            };

            ticket.Histories.Add(new TicketHistory
            {
                OldStatus = null,
                NewStatus = TicketStatus.Open,
                Remarks = "Ticket created.",
                ChangedById = userId,
                ChangedAt = DateTime.UtcNow
            });

            await _unitOfWork.Tickets.AddAsync(ticket);

            await _unitOfWork.SaveAsync();

            return MapToDto(ticket);
        }

        // GET ALL TICKETS
        public async Task<IEnumerable<TicketResponseDto>>
            GetAllAsync(string userId, string role)
        {
            IEnumerable<Ticket> tickets;

            if (role == AppRoles.Admin)
            {
                tickets = await _unitOfWork.Tickets
                    .GetAllAsync();
            }
            else if (role == AppRoles.SupportAgent)
            {
                tickets = await _unitOfWork.Tickets
                    .FindAsync(t => t.AssignedToId == userId);
            }
            else if (role == AppRoles.User)
            {
                tickets = await _unitOfWork.Tickets
                    .FindAsync(t => t.CreatedById == userId);
            }
            else
            {
                throw new UnauthorizedAccessException(
                    "Access denied.");
            }

            return tickets
                .OrderByDescending(t => t.CreatedAt)
                .Select(MapToDto)
                .ToList();
        }

        // GET TICKET BY ID
        public async Task<TicketResponseDto?> GetByIdAsync(
            int id,
            string userId,
            string role)
        {
            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(id);

            if (ticket == null ||
                !CanViewTicket(ticket, userId, role))
            {
                return null;
            }

            return MapToDto(ticket);
        }

        // UPDATE TICKET
        public async Task<bool> UpdateAsync(
            int id,
            UpdateTicketDto dto,
            string userId,
            string role)
        {
            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(id);

            if (ticket == null ||
                !CanViewTicket(ticket, userId, role))
            {
                return false;
            }

            if (role != AppRoles.Admin)
            {
                if (role != AppRoles.User ||
                    ticket.CreatedById != userId ||
                    ticket.Status != TicketStatus.Open)
                {
                    throw new UnauthorizedAccessException(
                        "You cannot update this ticket.");
                }
            }

            if (!dto.Priority.HasValue)
            {
                throw new ArgumentException(
                    "Priority is required.");
            }

            ValidateTicketDetails(
                dto.Title,
                dto.Description,
                dto.Priority.Value);

            await ValidateCategoryAsync(dto.CategoryId);

            ticket.Title = dto.Title.Trim();
            ticket.Description = dto.Description.Trim();
            ticket.Priority = dto.Priority.Value;
            ticket.CategoryId = dto.CategoryId;
            ticket.UpdatedAt = DateTime.UtcNow;

            _unitOfWork.Tickets.Update(ticket);

            await _unitOfWork.SaveAsync();

            return true;
        }

        // ASSIGN TICKET
        public async Task<bool> AssignTicketAsync(
            int id,
            AssignTicketDto dto,
            string adminId)
        {
            var admin = await _userManager
                .FindByIdAsync(adminId);

            if (admin == null ||
                !admin.IsActive ||
                !await _userManager.IsInRoleAsync(
                    admin, AppRoles.Admin))
            {
                throw new UnauthorizedAccessException(
                    "Only an active admin can assign tickets.");
            }

            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(id);

            if (ticket == null)
            {
                return false;
            }

            if (ticket.Status == TicketStatus.Closed ||
                ticket.Status == TicketStatus.Resolved)
            {
                throw new ArgumentException(
                    "Cannot assign a closed or resolved ticket.");
            }

            if (string.IsNullOrWhiteSpace(dto.AssignedToId))
            {
                throw new ArgumentException(
                    "Support agent is required.");
            }

            var agent = await _userManager
                .FindByIdAsync(dto.AssignedToId.Trim());

            if (agent == null || !agent.IsActive)
            {
                throw new ArgumentException(
                    "Invalid or inactive support agent.");
            }

            var isSupportAgent = await _userManager
                .IsInRoleAsync(agent, AppRoles.SupportAgent);

            if (!isSupportAgent)
            {
                throw new ArgumentException(
                    "Selected user is not a support agent.");
            }

            if (ticket.AssignedToId == agent.Id)
            {
                return true;
            }

            ticket.AssignedToId = agent.Id;
            ticket.UpdatedAt = DateTime.UtcNow;

            var history = new TicketHistory
            {
                TicketId = ticket.Id,
                OldStatus = ticket.Status,
                NewStatus = ticket.Status,
                Remarks = $"Ticket assigned to {agent.FullName}.",
                ChangedById = adminId,
                ChangedAt = DateTime.UtcNow
            };

            _unitOfWork.Tickets.Update(ticket);

            await _unitOfWork.TicketHistories
                .AddAsync(history);

            await _unitOfWork.SaveAsync();

            return true;
        }

        // UPDATE TICKET STATUS
        public async Task<bool> UpdateTicketStatusAsync(
            int id,
            UpdateTicketStatusDto dto,
            string userId,
            string role)
        {
            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(id);

            if (ticket == null ||
                !CanViewTicket(ticket, userId, role))
            {
                return false;
            }

            if (role != AppRoles.Admin &&
                role != AppRoles.SupportAgent)
            {
                throw new UnauthorizedAccessException(
                    "You cannot update ticket status.");
            }

            if (!dto.Status.HasValue ||
                !Enum.IsDefined(
                    typeof(TicketStatus), dto.Status.Value))
            {
                throw new ArgumentException(
                    "Invalid ticket status.");
            }

            if (dto.Remarks?.Length > 1000)
            {
                throw new ArgumentException(
                    "Remarks cannot exceed 1000 characters.");
            }

            var oldStatus = ticket.Status;
            var newStatus = dto.Status.Value;

            if (oldStatus == newStatus)
            {
                return true;
            }

            if (!IsValidStatusTransition(oldStatus, newStatus))
            {
                throw new ArgumentException(
                    $"Cannot change status from {oldStatus} to {newStatus}.");
            }

            if (newStatus == TicketStatus.InProgress)
            {
                if (string.IsNullOrWhiteSpace(ticket.AssignedToId))
                {
                    throw new ArgumentException(
                        "Assign a support agent first.");
                }

                var agent = await _userManager
                    .FindByIdAsync(ticket.AssignedToId);

                if (agent == null ||
                    !agent.IsActive ||
                    !await _userManager.IsInRoleAsync(
                        agent, AppRoles.SupportAgent))
                {
                    throw new ArgumentException(
                        "Assign an active support agent first.");
                }
            }

            ticket.Status = newStatus;
            ticket.UpdatedAt = DateTime.UtcNow;

            if (newStatus == TicketStatus.Resolved)
            {
                ticket.ResolvedAt = DateTime.UtcNow;
            }
            else if (newStatus == TicketStatus.Reopened)
            {
                ticket.ResolvedAt = null;
            }

            var history = new TicketHistory
            {
                TicketId = ticket.Id,
                OldStatus = oldStatus,
                NewStatus = newStatus,
                Remarks = dto.Remarks?.Trim(),
                ChangedById = userId,
                ChangedAt = DateTime.UtcNow
            };

            _unitOfWork.Tickets.Update(ticket);

            await _unitOfWork.TicketHistories
                .AddAsync(history);

            await _unitOfWork.SaveAsync();

            return true;
        }

        // GET TICKET HISTORY
        public async Task<List<TicketHistoryResponseDto>?>
            GetTicketHistoryAsync(
                int id,
                string userId,
                string role)
        {
            var ticket = await _unitOfWork.Tickets
                .GetByIdAsync(id);

            if (ticket == null ||
                !CanViewTicket(ticket, userId, role))
            {
                return null;
            }

            var histories = await _unitOfWork.TicketHistories
                .FindAsync(h => h.TicketId == id);

            return histories
                .OrderByDescending(h => h.ChangedAt)
                .ThenByDescending(h => h.Id)
                .Select(h => new TicketHistoryResponseDto
                {
                    Id = h.Id,
                    TicketId = h.TicketId,
                    OldStatus = h.OldStatus?.ToString(),
                    NewStatus = h.NewStatus.ToString(),
                    Remarks = h.Remarks,
                    ChangedById = h.ChangedById,
                    ChangedAt = h.ChangedAt
                })
                .ToList();
        }

        // FILTERING, SEARCH AND PAGINATION
        public async Task<PagedTicketResponseDto> GetFilteredAsync(
            TicketFilterDto filter,
            string userId,
            string role)
        {
            if (filter.PageNumber < 1 ||
                filter.PageNumber > 1000000 ||
                filter.PageSize < 1 ||
                filter.PageSize > 100)
            {
                throw new ArgumentException("Invalid pagination values.");
            }

            var query = _context.Tickets
                .AsNoTracking()
                .AsQueryable();

            // Role-based access
            if (role == AppRoles.SupportAgent)
            {
                query = query.Where(t => t.AssignedToId == userId);
            }
            else if (role == AppRoles.User)
            {
                query = query.Where(t => t.CreatedById == userId);
            }
            else if (role != AppRoles.Admin)
            {
                throw new UnauthorizedAccessException("Access denied.");
            }

            // Search
            if (!string.IsNullOrWhiteSpace(filter.Search))
            {
                var search = filter.Search.Trim();

                query = query.Where(t =>
                    t.Title.Contains(search) ||
                    t.Description.Contains(search));
            }

            // Status filter
            if (filter.Status.HasValue)
            {
                query = query.Where(t =>
                    t.Status == filter.Status.Value);
            }

            // Priority filter
            if (filter.Priority.HasValue)
            {
                query = query.Where(t =>
                    t.Priority == filter.Priority.Value);
            }

            // Category filter
            if (filter.CategoryId.HasValue)
            {
                query = query.Where(t =>
                    t.CategoryId == filter.CategoryId.Value);
            }

            // Total records
            var totalRecords = await query.CountAsync();

            // Sorting and pagination
            var tickets = await query
                .OrderByDescending(t => t.CreatedAt)
                .ThenByDescending(t => t.Id)
                .Skip((filter.PageNumber - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToListAsync();

            return new PagedTicketResponseDto
            {
                PageNumber = filter.PageNumber,
                PageSize = filter.PageSize,
                TotalRecords = totalRecords,
                TotalPages = (int)Math.Ceiling(
                    totalRecords / (double)filter.PageSize),

                Items = tickets.Select(MapToDto).ToList()
            };
        }

        // STATUS TRANSITION VALIDATION
        private static bool IsValidStatusTransition(
            TicketStatus oldStatus,
            TicketStatus newStatus)
        {
            return oldStatus switch
            {
                TicketStatus.Open =>
                    newStatus == TicketStatus.InProgress,

                TicketStatus.InProgress =>
                    newStatus == TicketStatus.OnHold ||
                    newStatus == TicketStatus.Resolved,

                TicketStatus.OnHold =>
                    newStatus == TicketStatus.InProgress,

                TicketStatus.Resolved =>
                    newStatus == TicketStatus.Closed ||
                    newStatus == TicketStatus.Reopened,

                TicketStatus.Closed =>
                    newStatus == TicketStatus.Reopened,

                TicketStatus.Reopened =>
                    newStatus == TicketStatus.InProgress,

                _ => false
            };
        }

        // CATEGORY VALIDATION
        private async Task ValidateCategoryAsync(
            int categoryId)
        {
            var category = await _unitOfWork.Categories
                .GetByIdAsync(categoryId);

            if (category == null || !category.IsActive)
            {
                throw new ArgumentException(
                    "Invalid or inactive category.");
            }
        }

        // TICKET DETAILS VALIDATION
        private static void ValidateTicketDetails(
            string title,
            string description,
            TicketPriority priority)
        {
            if (string.IsNullOrWhiteSpace(title) ||
                title.Trim().Length < 3 ||
                title.Trim().Length > 200)
            {
                throw new ArgumentException(
                    "Title must contain 3 to 200 characters.");
            }

            if (string.IsNullOrWhiteSpace(description) ||
                description.Trim().Length < 10 ||
                description.Trim().Length > 2000)
            {
                throw new ArgumentException(
                    "Description must contain 10 to 2000 characters.");
            }

            if (!Enum.IsDefined(
                typeof(TicketPriority), priority))
            {
                throw new ArgumentException(
                    "Invalid ticket priority.");
            }
        }

        // ROLE-BASED ACCESS
        private static bool CanViewTicket(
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

        // ENTITY TO DTO MAPPING
        private static TicketResponseDto MapToDto(
            Ticket ticket)
        {
            return new TicketResponseDto
            {
                Id = ticket.Id,
                Title = ticket.Title,
                Description = ticket.Description,
                Status = ticket.Status.ToString(),
                Priority = ticket.Priority.ToString(),
                CategoryId = ticket.CategoryId,
                CreatedById = ticket.CreatedById,
                AssignedToId = ticket.AssignedToId,
                CreatedAt = ticket.CreatedAt,
                UpdatedAt = ticket.UpdatedAt,
                ResolvedAt = ticket.ResolvedAt
            };
        }
    }
}
