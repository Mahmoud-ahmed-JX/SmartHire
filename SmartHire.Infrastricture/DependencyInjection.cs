using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SmartHire.Application.Abstractions;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Infrastricture.Presistence;
using SmartHire.Infrastructure.Auth;
using Microsoft.Extensions.Options;



using SmartHire.Infrastructure.Persistence;
using SmartHire.Infrastructure.Presistence;
using SmartHire.Infrastructure.Files;
using SmartHire.Infrastructure.Email;
using SmartHire.Application.Common.Settings;
using SmartHire.Application.Abstractions.Services;
using SmartHire.Application.Services.Auth;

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


        // 3. JWT settings (binds appsettings.json "Jwt" section)
        services.Configure<JwtSettings>(
        (Action<JwtSettings>)(opts =>
        {
            configuration.GetSection("Jwt").Bind(opts);
        }));

        //// 4. Infrastructure service implementations
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();
        services.AddScoped<IFileStorageService, LocalFileStorageService>();
        services.AddScoped<IEmailService, ConsoleEmailService>();
        //services.AddScoped<IPdfExtractionService, SimplePdfExtractionService>();

        //Application Services
        services.AddScoped<IAuthService, AuthService>();

        return services;
    }
}