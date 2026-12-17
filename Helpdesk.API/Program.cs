using Helpdesk.DAL.Data;
using Microsoft.EntityFrameworkCore;
using Helpdesk.DAL.Entities;
using Microsoft.AspNetCore.Identity;
using Helpdesk.DAL.Interfaces;
using Helpdesk.DAL.Repositories;
using Helpdesk.BLL.Interfaces;
using Helpdesk.BLL.Services;
using Helpdesk.API.Seeders;
using Helpdesk.BLL.Settings;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Helpdesk.API.ExceptionHandlers;
using Helpdesk.API.Transformers;

var builder = WebApplication.CreateBuilder(args);

// Controllers
builder.Services.AddControllers();

// OpenAPI and Swagger JWT Configuration
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer
        <BearerSecuritySchemeTransformer>();
});

// Global Exception Handling
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

// Data Protection
builder.Services.AddDataProtection();

// Database Configuration
var connectionString = builder.Configuration
    .GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "DefaultConnection is not configured.");

builder.Services.AddDbContext<ApplicationDbContext>(
    options => options.UseSqlServer(connectionString));

// ASP.NET Core Identity
builder.Services.AddIdentityCore<ApplicationUser>(options =>
{
    options.Password.RequiredLength = 8;
    options.Password.RequireDigit = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireNonAlphanumeric = true;
    options.Password.RequiredUniqueChars = 4;

    options.User.RequireUniqueEmail = true;

    options.Lockout.DefaultLockoutTimeSpan =
        TimeSpan.FromMinutes(5);

    options.Lockout.MaxFailedAccessAttempts = 5;
    options.Lockout.AllowedForNewUsers = true;

    options.SignIn.RequireConfirmedEmail = false;
})
.AddRoles<IdentityRole>()
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddSignInManager()
.AddDefaultTokenProviders();

// JWT Configuration
var jwtSection = builder.Configuration
    .GetSection(JwtSettings.SectionName);

var jwtSettings = jwtSection.Get<JwtSettings>()
    ?? throw new InvalidOperationException(
        "JWT settings are missing.");

if (string.IsNullOrWhiteSpace(jwtSettings.Key) ||
    string.IsNullOrWhiteSpace(jwtSettings.Issuer) ||
    string.IsNullOrWhiteSpace(jwtSettings.Audience) ||
    jwtSettings.ExpiryMinutes <= 0)
{
    throw new InvalidOperationException(
        "JWT configuration is invalid.");
}

var keyBytes = Convert.FromBase64String(jwtSettings.Key);

if (keyBytes.Length < 32)
{
    throw new InvalidOperationException(
        "JWT signing key must be at least 256 bits.");
}

builder.Services.Configure<JwtSettings>(jwtSection);

// Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme =
        JwtBearerDefaults.AuthenticationScheme;

    options.DefaultChallengeScheme =
        JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.MapInboundClaims = false;

    options.TokenValidationParameters =
        new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            RequireExpirationTime = true,
            RequireSignedTokens = true,

            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,

            IssuerSigningKey =
                new SymmetricSecurityKey(keyBytes),

            ValidAlgorithms = new[]
            {
                SecurityAlgorithms.HmacSha256
            },

            NameClaimType = "name",
            RoleClaimType = "role",
            ClockSkew = TimeSpan.Zero
        };

    // JWT Security Stamp and Active User Validation
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            var userManager = context.HttpContext
                .RequestServices
                .GetRequiredService<UserManager<ApplicationUser>>();

            var userId = context.Principal?
                .FindFirst("sub")?.Value;

            var tokenStamp = context.Principal?
                .FindFirst("security_stamp")?.Value;

            // Validate required claims
            if (string.IsNullOrWhiteSpace(userId) ||
                string.IsNullOrWhiteSpace(tokenStamp))
            {
                context.Fail("Invalid token.");
                return;
            }

            // Find user in database
            var user = await userManager.FindByIdAsync(userId);

            // Check account status
            if (user == null || !user.IsActive)
            {
                context.Fail(
                    "User account is inactive or unavailable.");

                return;
            }

            // Validate security stamp
            var currentStamp =
                await userManager.GetSecurityStampAsync(user);

            if (!string.Equals(
                tokenStamp,
                currentStamp,
                StringComparison.Ordinal))
            {
                context.Fail("Token is no longer valid.");
                return;
            }
        }
    };
});

// Authorization
builder.Services.AddAuthorization();

// Dependency Injection
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<ICategoryService, CategoryService>();
builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<ITicketService, TicketService>();
builder.Services.AddScoped<ICommentService, CommentService>();
builder.Services.AddScoped<DashboardService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});


var app = builder.Build();

// Seed Roles and Admin
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;

    var roleManager =
        services.GetRequiredService<RoleManager<IdentityRole>>();

    await RoleSeeder.SeedRolesAsync(roleManager);

    if (app.Environment.IsDevelopment())
    {
        await AdminSeeder.SeedAdminAsync(
            services,
            app.Configuration);
    }
}

// Exception Handling Middleware
app.UseExceptionHandler();

// Swagger UI
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint(
            "/openapi/v1.json",
            "Helpdesk API V1");
    });
}


// Middleware Pipeline
app.UseHttpsRedirection();

app.UseCors("ReactPolicy");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();