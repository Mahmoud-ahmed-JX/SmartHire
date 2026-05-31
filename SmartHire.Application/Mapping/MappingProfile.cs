using AutoMapper;
using SmartHire.Application.Dtos.Assessments;
using SmartHire.Application.Dtos.Auth;
using SmartHire.Application.Dtos.Behavioral;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Application.Dtos.Candidates;
using SmartHire.Application.Dtos.Companies;
using SmartHire.Application.Dtos.Insights;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Entities.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Xml.Linq;

namespace SmartHire.Application.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {

           
            #region Candidate
            CreateMap<CandidateProfile, CandidateProfileDto>()
               .ForMember(d => d.Email, o => o.MapFrom(s => s.User.Email))
               .ForMember(d => d.Skills, o => o.MapFrom(s => s.Skills))
               .ForMember(d => d.Experiences, o => o.MapFrom(s => s.Experience))
               .ForMember(d => d.Educations, o => o.MapFrom(s => s.Education));
            CreateMap<CandidateSkill, CandidateSkillDto>();
            CreateMap<CandidateExperience, CandidateExperienceDto>()
                .ForCtorParam("Position", o => o.MapFrom(s => s.Position));
            CreateMap<CandidateEducation, CandidateEducationDto>();
            CreateMap<AddCandidateExperienceDto, CandidateExperience>()
                .ForMember(d => d.Id, o => o.Ignore())
                .ForMember(d => d.CandidateProfileId, o => o.Ignore())
                .ForMember(d => d.CandidateProfile, o => o.Ignore());
            CreateMap<AddCandidateEducationDto, CandidateEducation>()
                .ForMember(d => d.Id, o => o.Ignore())
                .ForMember(d => d.CandidateProfileId, o => o.Ignore())
                .ForMember(d => d.CandidateProfile, o => o.Ignore());
            CreateMap<CandidateDocument, CandidateDocumentDto>()
            .ForMember(d => d.OriginalFileName,
            o => o.MapFrom(s => s.StoredFile.OriginalFileName))
            .ForMember(d => d.DownloadUrl, o => o.Ignore());

            CreateMap<UpdateCandidateProfileDto, CandidateProfile>()
                .ForMember(d => d.Id, o => o.Ignore())
                .ForMember(d => d.UserId, o => o.Ignore())
                .ForMember(d => d.User, o => o.Ignore())
                .ForMember(d => d.Skills, o => o.Ignore())
                .ForMember(d => d.Documents, o => o.Ignore())
                .ForMember(d => d.Settings, o => o.Ignore());

            CreateMap<CandidateSetting, CandidateSettingDto>();
            CreateMap<UpdateCandidateSettingsDto, CandidateSetting>()
                .ForMember(d => d.Id, o => o.Ignore())
                .ForMember(d => d.CandidateProfileId, o => o.Ignore())
                .ForMember(d => d.CandidateProfile, o => o.Ignore());
            #endregion
            #region Company
            CreateMap<CompanySetting, HRSettingDto>();
            CreateMap<UpdateHRSettingDto, CompanySetting>();
            CreateMap<UpdateCompanyProfileDto, Company>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.LogoFileId, o => o.Ignore())
            .ForMember(d => d.Logo, o => o.Ignore())
            .ForMember(d => d.HRProfiles, o => o.Ignore())
            .ForMember(d => d.Settings, o => o.Ignore());
            #endregion

            #region Campain
            CreateMap<CreateCampaignDto, HiringCampaign>()
            .ForMember(d => d.Skills, o => o.Ignore());
            CreateMap<HiringCampaign, CampaignListDto>()
                .ForCtorParam("CompanyName", o => o.MapFrom(s => s.Company.Name))
                .ForCtorParam("Department", o => o.MapFrom(s => s.Department))
                .ForCtorParam("CreatedAt", o => o.MapFrom(s => s.CreatedAt))
                .ForCtorParam("TotalApplicants",
                    o => o.MapFrom(s => s.Applications.Count))
                .ForCtorParam("QualifiedApplicants",
                    o => o.MapFrom(s => s.Applications.Count(a =>
                        a.Status == SmartHire.Domain.Enums.ApplicationStatus.Qualified ||
                        a.Status == SmartHire.Domain.Enums.ApplicationStatus.Shortlisted ||
                        a.Status == SmartHire.Domain.Enums.ApplicationStatus.Hired)));
            CreateMap<HiringCampaign, CampaignDetailDto>()
            .ForMember(d => d.CompanyName, o => o.MapFrom(s => s.Company.Name))
            .ForMember(d => d.RequiredSkills,
            o => o.MapFrom(s => s.Skills.Where(x => x.IsRequired)))
            .ForMember(d => d.PreferredSkills,
            o => o.MapFrom(s => s.Skills.Where(x => !x.IsRequired)))
            .ForMember(d => d.LinkedAssessmentId,
                o => o.MapFrom(s => s.LinkedAssessments
                    .Select(la => (Guid?)la.AssessmentId).FirstOrDefault()))
            .ForMember(d => d.LinkedAssessmentName,
                o => o.MapFrom(s => s.LinkedAssessments
                    .Select(la => la.Assessment.Name).FirstOrDefault()))
            .ForMember(d => d.LinkedAssessmentStartDate,
                o => o.MapFrom(s => s.LinkedAssessments
                    .Select(la => (DateTime?)la.StartDateTime).FirstOrDefault()))
            .ForMember(d => d.LinkedAssessmentEndDate,
                o => o.MapFrom(s => s.LinkedAssessments
                    .Select(la => (DateTime?)la.EndDateTime).FirstOrDefault()))
            .ForMember(d => d.LinkedAssessmentAttemptsAllowed,
                o => o.MapFrom(s => s.LinkedAssessments
                    .Select(la => (int?)la.AttemptsAllowed).FirstOrDefault()))
            .ForMember(d => d.TotalApplicants,
                o => o.MapFrom(s => s.Applications.Count))
            .ForMember(d => d.QualifiedApplicants,
                o => o.MapFrom(s => s.Applications.Count(a =>
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.Qualified ||
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.Shortlisted ||
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.Hired)))
            .ForMember(d => d.UnderReviewApplicants,
                o => o.MapFrom(s => s.Applications.Count(a =>
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.Submitted ||
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.AssessmentPending ||
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.AssessmentCompleted)))
            .ForMember(d => d.RejectedApplicants,
                o => o.MapFrom(s => s.Applications.Count(a =>
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.Rejected ||
                    a.Status == SmartHire.Domain.Enums.ApplicationStatus.Withdrawn)));
            CreateMap<CampaignSkill, CampaignSkillDto>();
            CreateMap<JobApplication, JobApplicationDto>()
            .ForMember(d => d.CampaignTitle, o => o.MapFrom(s => s.Campaign.Title))
            .ForMember(d => d.CompanyName, o => o.MapFrom(s => s.Campaign.Company.Name));

            CreateMap<UpdateCampaignDto, HiringCampaign>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.CompanyId, o => o.Ignore())
            .ForMember(d => d.CreatedByHRId, o => o.Ignore())
            .ForMember(d => d.Status, o => o.Ignore())
            .ForMember(d => d.CreatedAt, o => o.Ignore())
            .ForMember(d => d.Skills, o => o.Ignore())
            .ForMember(d => d.Applications, o => o.Ignore())
            .ForMember(d => d.IsDeleted, o => o.Ignore())
            .ForMember(d => d.DeletedAt, o => o.Ignore());
            #endregion

            #region Assessment

            // Assessment
            CreateMap<CreateAssessmentDto, Assessment>();

            CreateMap<UpdateAssessmentDto, Assessment>();

            CreateMap<Assessment, AssessmentDto>()
                .ForMember(d => d.Sections, o => o.MapFrom(s =>
                    s.Sections.OrderBy(sec => sec.OrderIndex)));

            CreateMap<CreateSectionDto, AssessmentSection>()
                .ForMember(d => d.AssessmentId, o => o.Ignore())
                .ForMember(d => d.Assessment, o => o.Ignore())
                .ForMember(d => d.AssessmentQuestions, o => o.Ignore());

            CreateMap<AssessmentSection, AssessmentSectionDto>()
                .ForMember(d => d.Questions, o => o.MapFrom(s =>
                    s.AssessmentQuestions.OrderBy(aq => aq.OrderIndex)));

            CreateMap<CreateQuestionDto, Question>()
                .ForMember(d => d.CompanyId, o => o.Ignore())
                .ForMember(d => d.CreatedByHRId, o => o.Ignore())
                .ForMember(d => d.Options, o => o.Ignore())
                .ForMember(d => d.AssessmentQuestions, o => o.Ignore())
                .ForMember(d => d.Company, o => o.Ignore());

            CreateMap<Question, QuestionDto>();

            CreateMap<AssessmentQuestion, QuestionDto>()
                .ForMember(d => d.Id, o => o.MapFrom(s => s.Question.Id))
                .ForMember(d => d.Text, o => o.MapFrom(s => s.Question.Text))
                .ForMember(d => d.Type, o => o.MapFrom(s => s.Question.Type))
                .ForMember(d => d.Category, o => o.MapFrom(s => s.Question.Category))
                .ForMember(d => d.Topic, o => o.MapFrom(s => s.Question.Topic))
                .ForMember(d => d.Difficulty, o => o.MapFrom(s => s.Question.Difficulty))
                .ForMember(d => d.ScorePoints, o => o.MapFrom(s =>
                    s.ScorePointsOverride ?? s.Question.ScorePoints))
                .ForMember(d => d.CodeSnippet, o => o.MapFrom(s => s.Question.CodeSnippet))
                .ForMember(d => d.ImageUrl, o => o.MapFrom(s => s.Question.ImageUrl))
                .ForMember(d => d.IsArchived, o => o.MapFrom(s => s.Question.IsArchived))
                .ForMember(d => d.Options, o => o.MapFrom(s =>
                    s.Question.Options.OrderBy(opt => opt.OrderIndex)));

            CreateMap<CreateOptionDto, QuestionOption>()
                .ForMember(d => d.QuestionId, o => o.Ignore())
                .ForMember(d => d.Question, o => o.Ignore());

            CreateMap<QuestionOption, QuestionOptionDto>();
            #endregion

            #region Results
            //CreateMap<AssessmentSectionResult, SectionResultDto>()
            //.ForMember(d => d.SectionName, o => o.MapFrom(s => s.Section.Name))
            //.ForMember(d => d.Type, o => o.MapFrom(s => s.Section.Type));
            //CreateMap<CandidateReadinessScore, ReadinessScoreDto>();
            //CreateMap<CandidateSkillGap, SkillGapDto>();
            //CreateMap<CandidateRankingResult, RankingResultDto>()
            //.ForMember(d => d.CandidateFullName,
            //o => o.MapFrom(s => s.CandidateProfile.FirstName + " " + s.CandidateProfile.LastName))
            //.ForMember(d => d.CandidateEmail,
            //o => o.MapFrom(s => s.CandidateProfile.User.Email))
            //.ForMember(d => d.IntegrityStatus,
            //o => o.MapFrom(s => s.JobApplication.Attempts
            //.OrderByDescending(a => a.SubmittedAt)
            //.Select(a => a.IntegrityStatus)
            //.FirstOrDefault())); 
            #endregion

            // Behavioral
            CreateMap<AntiCheatConfig, AntiCheatConfigDto>();
            CreateMap<AntiCheatConfigDto, AntiCheatConfig>();

            // Insights
            CreateMap<CandidateReadinessScore, ReadinessScoreDto>();
            CreateMap<CandidateSkillGap, SkillGapDto>();

        }
    }
}
