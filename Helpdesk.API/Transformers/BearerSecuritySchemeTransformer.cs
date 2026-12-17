using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace Helpdesk.API.Transformers
{
    public sealed class BearerSecuritySchemeTransformer
        : IOpenApiDocumentTransformer
    {
        private readonly IAuthenticationSchemeProvider
            _authenticationSchemeProvider;

        public BearerSecuritySchemeTransformer(
            IAuthenticationSchemeProvider authenticationSchemeProvider)
        {
            _authenticationSchemeProvider =
                authenticationSchemeProvider;
        }

        public async Task TransformAsync(
            OpenApiDocument document,
            OpenApiDocumentTransformerContext context,
            CancellationToken cancellationToken)
        {
            var schemes = await
                _authenticationSchemeProvider.GetAllSchemesAsync();

            if (!schemes.Any(x => x.Name == "Bearer"))
            {
                return;
            }

            document.Components ??= new OpenApiComponents();

            document.Components.SecuritySchemes ??=
                new Dictionary<string, IOpenApiSecurityScheme>();

            document.Components.SecuritySchemes["Bearer"] =
                new OpenApiSecurityScheme
                {
                    Type = SecuritySchemeType.Http,
                    Scheme = "bearer",
                    BearerFormat = "JWT",
                    Description = "Enter your JWT token."
                };

            foreach (var path in document.Paths)
            {
                // Registration and login are public.
                if (path.Key.StartsWith(
                    "/api/Auth/",
                    StringComparison.OrdinalIgnoreCase))
                {
                    continue;
                }

                if (path.Value.Operations == null)
                {
                    continue;
                }

                foreach (var operation in path.Value.Operations)
                {
                    operation.Value.Security ??= [];

                    operation.Value.Security.Add(
                        new OpenApiSecurityRequirement
                        {
                            [new OpenApiSecuritySchemeReference(
                                "Bearer", document)] = []
                        });
                }
            }
        }
    }
}