using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Settings;
using SmartHire.Application.Mapping;
using SmartHire.Application.Services.Applications;
using SmartHire.Application.Services.Assessments;
using SmartHire.Application.Services.Auth;
using SmartHire.Application.Services.Behavioral;
using SmartHire.Application.Services.Campaigns;
using SmartHire.Application.Services.Candidate;
using SmartHire.Application.Services.Companie;
using SmartHire.Application.Services.Notifications;
using SmartHire.Application.Services.PdfExtraction;
using SmartHire.Application.Services.Ranking;
using SmartHire.Application.Services.Readiness;
using SmartHire.Application.Services.Scoring;
using SmartHire.Application.Services.Thresholds;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Infrastricture.Presistence;
using SmartHire.Infrastructure.Auth;
using SmartHire.Infrastructure.Email;
using SmartHire.Infrastructure.Files;
using SmartHire.Infrastructure.PdfExtraction;

using SmartHire.Infrastructure.Presistence;
using static UglyToad.PdfPig.DocumentLayoutAnalysis.TextExtractor.ContentOrderTextExtractor;

namespace SmartHire.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // 1. Database
        services.AddDbContext<SmartHireDbContext>(options =>
        {

            options.UseSqlServer(
                configuration.GetConnectionString("DefaultConnection"),
                sql => sql.MigrationsAssembly(
                    typeof(SmartHireDbContext).Assembly.FullName));
           
        });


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
        services.AddScoped<IPdfExtractionService, SimplePdfExtractionService>();

        //Application Services
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<ICandidateProfileService, CandidateProfileService>();
        services.AddScoped<ICompanyService, CompanyService>();
        services.AddScoped<IHRSettingsService, HRSettingsService>();
        services.AddScoped<ICampaignService, CampaignService>();
        services.AddScoped<IApplicationService, ApplicationService>();
        services.AddScoped<IPublicJobService, PublicJobService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IAssessmentService, AssessmentService>();
        services.AddScoped<IQuestionService, QuestionService>();
        services.AddScoped<IPdfExtractionJobService, PdfExtractionJobService>();
        services.AddScoped<ICampaignAssessmentService, CampaignAssessmentService>();
        services.AddScoped<IAttemptService, AttemptService>();
        services.AddScoped<IScoringService, ScoringService>();
        services.AddScoped<IThresholdService, ThresholdService>();
        services.AddScoped<IRankingService, RankingService>();
        services.AddScoped<IReadinessService, ReadinessService>();
        services.AddScoped<IBehaviorEventService, BehaviorEventService>();
        services.AddScoped<IAntiCheatService, AntiCheatService>();

        services.AddAutoMapper(cfg => { }, typeof(MappingProfile).Assembly);

        return services;
    }
}