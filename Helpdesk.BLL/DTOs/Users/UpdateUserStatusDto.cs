using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Users
{
    public class UpdateUserStatusDto
    {
        [Required]
        public bool? IsActive { get; set; }
    }
}