using System.ComponentModel.DataAnnotations;

namespace Helpdesk.BLL.DTOs.Auth
{
    public class LoginDto
    {
        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Invalid email address.")]
        [StringLength(256)]
        public string Email { get; set; } = string.Empty;


        [Required(ErrorMessage = "Password is required.")]
        [StringLength(128)]
        public string Password { get; set; } = string.Empty;
    }
}