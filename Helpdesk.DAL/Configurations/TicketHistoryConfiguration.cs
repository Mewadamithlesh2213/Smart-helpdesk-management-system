
using Helpdesk.DAL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Helpdesk.DAL.Configurations
{
    public class TicketHistoryConfiguration
        : IEntityTypeConfiguration<TicketHistory>
    {
        public void Configure(
            EntityTypeBuilder<TicketHistory> builder)
        {
            builder.HasKey(h => h.Id);

            builder.HasOne(h => h.Ticket)
                .WithMany(t => t.Histories)
                .HasForeignKey(h => h.TicketId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(h => h.ChangedBy)
                .WithMany()
                .HasForeignKey(h => h.ChangedById)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
