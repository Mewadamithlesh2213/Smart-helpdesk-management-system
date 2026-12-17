namespace Helpdesk.BLL.Exceptions
{
    public class LoginFailedException : Exception
    {
        public LoginFailedException()
            : base("Invalid email or password.")
        {
        }

        public LoginFailedException(string message)
            : base(message)
        {
        }

        public LoginFailedException(
            string message,
            Exception innerException)
            : base(message, innerException)
        {
        }
    }
}