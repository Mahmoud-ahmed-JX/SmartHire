// SmartHire.Application/DependencyInjection.cs
using Microsoft.Extensions.DependencyInjection;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Mapping;
using SmartHire.Application.Services.Analytics;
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

namespace SmartHire.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(
        this IServiceCollection services)
    {
        // Application services
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<ICandidateProfileService, CandidateProfileService>();
        services.AddScoped<ICompanyService, CompanyService>();
        services.AddScoped<IHRSettingsService, HRSettingsService>();
        services.AddScoped<ICampaignService, CampaignService>();
        services.AddScoped<IApplicationService, ApplicationService>();
        services.AddScoped<IPublicJobService, PublicJobService>();
        services.AddScoped<ISavedJobService, SavedJobService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IAssessmentService, AssessmentService>();
        services.AddScoped<IQuestionService, QuestionService>();
        services.AddScoped<IPdfExtractionJobService, PdfExtractionJobService>();
        services.AddScoped<ICampaignAssessmentService, CampaignAssessmentService>();
        services.AddScoped<IAttemptService, AttemptService>();
        services.AddScoped<IScoringService, ScoringService>();
        services.AddScoped<IGradingService, GradingService>();
        services.AddScoped<IThresholdService, ThresholdService>();
        services.AddScoped<IRankingService, RankingService>();
        services.AddScoped<IReadinessService, ReadinessService>();
        services.AddScoped<IBehaviorEventService, BehaviorEventService>();
        services.AddScoped<IAntiCheatService, AntiCheatService>();
        services.AddScoped<IHRAnalyticsService, HRAnalyticsService>();

        // AutoMapper
        services.AddAutoMapper(cfg => { }, typeof(MappingProfile).Assembly);

       

        return services;
    }
}