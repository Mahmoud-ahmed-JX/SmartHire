using FluentValidation;
using FluentValidation.AspNetCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;


using SmartHire.API.Authorization;
using SmartHire.API.Middleware;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Services.Applications;
using SmartHire.Application.Services.Assessments;
using SmartHire.Application.Services.Auth;
using SmartHire.Application.Services.Campaigns;
using SmartHire.Application.Services.Candidate;
using SmartHire.Application.Services.Companie;

using SmartHire.Application.Services.Notifications;
using SmartHire.Application.Services.PdfExtraction;
using SmartHire.Application.Services.Ranking;
using SmartHire.Application.Services.Readiness;
using SmartHire.Application.Services.Scoring;
using SmartHire.Application.Services.Thresholds;
using SmartHire.Application.Validation.Assessments;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Infrastricture.Presistence;
using SmartHire.Infrastructure;
using SmartHire.Infrastructure.Identity;
using SmartHire.Infrastructure.PdfExtraction;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using System.Threading.RateLimiting;


JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();
JsonWebTokenHandler.DefaultInboundClaimTypeMap.Clear();

var builder = WebApplication.CreateBuilder(args);

// ■■ Infrastructure (DbContext, Identity, UnitOfWork, file storage) ■■■■■■■■■■
builder.Services.AddInfrastructure(builder.Configuration);

// ■■ Controllers ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddControllers()
    .AddJsonOptions(opts =>
        opts.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter()));

// ■■ FluentValidation ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// Scans the Application assembly for all AbstractValidator<T> classes
// AddFluentValidationAutoValidation makes validators fire automatically
// on controller action parameters — without this validators never run
builder.Services.AddValidatorsFromAssembly(
    typeof(CreateAssessmentDtoValidator).Assembly);
builder.Services.AddFluentValidationAutoValidation();



// CurrentUser — reads JWT claims from HttpContext
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();

// ■■ JWT Authentication 
var jwtSecret = builder.Configuration["Jwt:SecretKey"];
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

if (string.IsNullOrWhiteSpace(jwtSecret))
    throw new InvalidOperationException("Jwt:SecretKey is missing in appsettings.json");

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtIssuer,
            ValidateAudience = true,
            ValidAudience = jwtAudience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                                           Encoding.UTF8.GetBytes(jwtSecret)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

// ■■ Authorization policies ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireCandidate", p => p.RequireRole("Candidate"));
    options.AddPolicy("RequireHR", p => p.RequireRole("HR"));
    options.AddPolicy("RequireAdmin", p => p.RequireRole("Admin"));
    options.AddPolicy("RequireHRorAdmin", p => p.RequireRole("HR", "Admin"));
});

// ■■ Rate limiting ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// login  policy → used by [EnableRateLimiting("login")]  on AuthController
// upload policy → used by [EnableRateLimiting("upload")] on PdfExtractionController
builder.Services.AddRateLimiter(opts =>
{
    opts.AddFixedWindowLimiter("login", o =>
    {
        o.Window = TimeSpan.FromMinutes(1);
        o.PermitLimit = 5;
        o.QueueLimit = 0;
        o.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
    });

    opts.AddFixedWindowLimiter("upload", o =>
    {
        o.Window = TimeSpan.FromMinutes(1);
        o.PermitLimit = 10;
        o.QueueLimit = 0;
    });
});

// ■■ CORS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
var allowedOrigins = builder.Configuration
    .GetSection("AllowedOrigins")
    .Get<string[]>() ?? new[] { "http://localhost:3000" };

builder.Services.AddCors(options =>
    options.AddPolicy("Frontend", policy =>
        policy
            .WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials()));

// ■■ Swagger / OpenAPI ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "SmartHire API", Version = "v1" });

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token here"
    });

    // Swashbuckle 10+ syntax — delegate-based, uses OpenApiSecuritySchemeReference
    c.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
        });
});
// ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
var app = builder.Build();

// ■■ Seed roles (Admin, HR, Candidate) ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// ■■ Seed roles, admin, and platform ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
using (var scope = app.Services.CreateScope())
{
    var sp = scope.ServiceProvider;

    var rm = sp.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
    var um = sp.GetRequiredService<UserManager<ApplicationUser>>();
    var db = sp.GetRequiredService<SmartHireDbContext>();

    // Existing seeders
    await IdentitySeeder.SeedRolesAsync(rm);

    var adminEmail = app.Configuration["Admin:Email"] ?? "admin@smarthire.com";
    var adminPassword = app.Configuration["Admin:Password"] ?? "Admin@1234!";
    await IdentitySeeder.SeedAdminAsync(um, adminEmail, adminPassword);

    // NEW — Platform seeder (Sprint 7A)
    var platformCompanyId = Guid.Parse(
        app.Configuration["Platform:CompanyId"]
        ?? "00000000-0000-0000-0000-000000000001");
    var platformCompanyName = app.Configuration["Platform:CompanyName"]
        ?? "SmartHire Platform";
    var platformIndustry = app.Configuration["Platform:Industry"] ?? "Platform";
    var platformSize = app.Configuration["Platform:CompanySize"] ?? "N/A";
    var platformDescription = app.Configuration["Platform:Description"]
        ?? "Platform-managed practice content for candidates.";

    await IdentitySeeder.SeedPlatformAsync(
        db, um,
        platformCompanyId,
        platformCompanyName,
        platformIndustry,
        platformSize,
        platformDescription,
        adminEmail);
}

// ■■ Middleware pipeline — ORDER MATTERS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// 1. Exception handler first — catches errors from everything below
app.UseMiddleware<ExceptionHandlingMiddleware>();

// 2. CORS before rate limiter and auth so preflight requests are handled
app.UseCors("Frontend");

// 3. Rate limiter
app.UseRateLimiter();

// 4. Swagger (dev only)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 5. HTTPS redirect
app.UseHttpsRedirection();

// 6. Static files (wwwroot — used for uploaded CV/logo/PDF storage)
app.UseStaticFiles();

// 7. Authentication before Authorization — order is mandatory
app.UseAuthentication();
app.UseAuthorization();

// 8. Controllers
app.MapControllers();

app.Run();