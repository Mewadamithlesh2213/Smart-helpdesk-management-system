using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Comment
{
    public class CreateCommentDto
    {
        [Required]
        [StringLength(2000, MinimumLength = 1)]
        public string Comment { get; set; } = string.Empty;
    }
}