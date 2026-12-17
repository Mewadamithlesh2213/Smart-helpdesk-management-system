namespace Helpdesk.BLL.Exceptions
{
    public class DuplicateUserException : Exception
    {
        public DuplicateUserException()
            : base("Registration could not be completed.")
        {
        }

        public DuplicateUserException(string message)
            : base(message)
        {
        }

        public DuplicateUserException(
            string message,
            Exception innerException)
            : base(message, innerException)
        {
        }
    }
}