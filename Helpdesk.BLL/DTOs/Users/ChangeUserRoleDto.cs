using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Users
{
    public class ChangeUserRoleDto
    {
        [Required]
        [StringLength(50)]
        public string Role { get; set; } = string.Empty;
    }
}