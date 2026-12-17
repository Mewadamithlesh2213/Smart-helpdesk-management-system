namespace Helpdesk.BLL.Exceptions
{
    public class RegistrationValidationException
        : Exception
    {
        public IReadOnlyList<string> Errors { get; }
            = Array.Empty<string>();

        public RegistrationValidationException()
            : base("Registration validation failed.")
        {
        }

        public RegistrationValidationException(
            string message)
            : base(message)
        {
        }

        public RegistrationValidationException(
            string message,
            Exception innerException)
            : base(message, innerException)
        {
        }

        public RegistrationValidationException(
            IEnumerable<string> errors)
            : base("Registration validation failed.")
        {
            Errors = Array.AsReadOnly(errors.ToArray());
        }
    }
}