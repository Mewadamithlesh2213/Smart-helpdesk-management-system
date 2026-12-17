
using Helpdesk.DAL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Helpdesk.DAL.Configurations
{
    public class TicketConfiguration
        : IEntityTypeConfiguration<Ticket>
    {
        public void Configure(
            EntityTypeBuilder<Ticket> builder)
        {
            builder.HasKey(t => t.Id);

            // Ticket and Category relationship
            builder.HasOne(t => t.Category)
                .WithMany(c => c.Tickets)
                .HasForeignKey(t => t.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            // Ticket creator relationship
            builder.HasOne(t => t.CreatedBy)
                .WithMany()
                .HasForeignKey(t => t.CreatedById)
                .OnDelete(DeleteBehavior.Restrict);

            // Assigned support agent relationship
            builder.HasOne(t => t.AssignedTo)
                .WithMany()
                .HasForeignKey(t => t.AssignedToId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.Restrict);

            // Indexes for ticket filtering
            builder.HasIndex(t => t.Status);

            builder.HasIndex(t => t.Priority);

            builder.HasIndex(t => t.CreatedAt);
        }
    }
}
