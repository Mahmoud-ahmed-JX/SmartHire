// SmartHire.Infrastructure/DependencyInjection.cs
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Settings;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Infrastricture.Presistence;
using SmartHire.Infrastructure.Auth;
using SmartHire.Infrastructure.Email;
using SmartHire.Infrastructure.Files;
using SmartHire.Infrastructure.PdfExtraction;
using SmartHire.Infrastructure.Presistence;

namespace SmartHire.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // 1. Database
        services.AddDbContext<SmartHireDbContext>(options =>
            options.UseSqlServer(
                configuration.GetConnectionString("DefaultConnection"),
                sql => sql.MigrationsAssembly(
                    typeof(SmartHireDbContext).Assembly.FullName)));

        // 2. Identity
        services.AddIdentity<ApplicationUser, IdentityRole<Guid>>(opts =>
        {
            opts.Password.RequireDigit = true;
            opts.Password.RequireLowercase = true;
            opts.Password.RequireUppercase = true;
            opts.Password.RequireNonAlphanumeric = true;
            opts.Password.RequiredLength = 8;
        })
        .AddEntityFrameworkStores<SmartHireDbContext>()
        .AddDefaultTokenProviders();

        // 3. JWT settings
        services.Configure<JwtSettings>(
            configuration.GetSection("Jwt"));

        // 4. Email settings
        services.Configure<EmailSettings>(
            configuration.GetSection("Email"));

        // 5. Infrastructure service implementations
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IFileStorageService, LocalFileStorageService>();
        services.AddScoped<IEmailService, SmtpEmailService>();
        services.AddScoped<IGoogleAuthService, GoogleAuthService>();
        services.AddScoped<IPdfExtractionService, SimplePdfExtractionService>();

        return services;
    }
}