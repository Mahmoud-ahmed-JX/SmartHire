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
using SmartHire.Application;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Validation.Assessments;
using SmartHire.Domain.Entities.Identity;

using SmartHire.Infrastructure;
using SmartHire.Infrastructure.Identity;
using SmartHire.Infrastructure.Presistence;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using System.Threading.RateLimiting;

JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear();
JsonWebTokenHandler.DefaultInboundClaimTypeMap.Clear();

var builder = WebApplication.CreateBuilder(args);

// ■■ Application + Infrastructure ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

// ■■ Controllers ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddControllers()
    .AddJsonOptions(opts =>
        opts.JsonSerializerOptions.Converters.Add(
            new System.Text.Json.Serialization.JsonStringEnumConverter()));

// ■■ FluentValidation ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddValidatorsFromAssembly(
    typeof(CreateAssessmentDtoValidator).Assembly);
builder.Services.AddFluentValidationAutoValidation();

// ■■ CurrentUser — reads JWT claims from HttpContext ■■■■■■■■■■■■■■■■■■■■■■■■■
builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();

// ■■ JWT Authentication ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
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

    c.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
        });
});

// ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
var app = builder.Build();

// ■■ Seed roles, admin, and platform ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
using (var scope = app.Services.CreateScope())
{
    var sp = scope.ServiceProvider;

    var rm = sp.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
    var um = sp.GetRequiredService<UserManager<ApplicationUser>>();
    var db = sp.GetRequiredService<SmartHireDbContext>();

    await IdentitySeeder.SeedRolesAsync(rm);
    await IdentitySeeder.SeedAdminAsync(
        um,
        app.Configuration["Admin:Email"]!,
        app.Configuration["Admin:Password"]!);

    await IdentitySeeder.SeedPlatformAsync(
        db, um,
        Guid.Parse(app.Configuration["Platform:CompanyId"]!),
        app.Configuration["Platform:CompanyName"]!,
        app.Configuration["Platform:Industry"]!,
        app.Configuration["Platform:CompanySize"]!,
        app.Configuration["Platform:Description"]!,
        app.Configuration["Admin:Email"]!);

    // Seed demo companies, HR users, candidates, campaigns, and applications
    try { await DataSeeder.SeedAsync(db, um); }
    catch (Exception ex) { Console.WriteLine($"[DataSeeder] Failed: {ex.Message}\n{ex.StackTrace}"); }

    // Seed exam attempts, results, behavioral flags, rankings
    try { await DataSeeder.SeedExamDataAsync(db); }
    catch (Exception ex) { Console.WriteLine($"[DataSeeder:Exam] Failed: {ex.Message}\n{ex.StackTrace}"); }
}

// ■■ Middleware pipeline — ORDER MATTERS ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
// 1. Exception handler — catches errors from everything below
app.UseMiddleware<ExceptionHandlingMiddleware>();

// 2. CORS — before rate limiter and auth so preflight requests are handled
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