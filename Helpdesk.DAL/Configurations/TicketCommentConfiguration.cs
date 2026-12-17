
using Helpdesk.DAL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Helpdesk.DAL.Configurations
{
    public class TicketCommentConfiguration
        : IEntityTypeConfiguration<TicketComment>
    {
        public void Configure(
            EntityTypeBuilder<TicketComment> builder)
        {
            builder.HasKey(c => c.Id);

            builder.HasOne(c => c.Ticket)
                .WithMany(t => t.Comments)
                .HasForeignKey(c => c.TicketId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
