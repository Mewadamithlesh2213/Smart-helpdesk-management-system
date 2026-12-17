namespace Helpdesk.BLL.DTOs.Auth
{
    public class JwtTokenResult
    {
        public string Token { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }
    }
}