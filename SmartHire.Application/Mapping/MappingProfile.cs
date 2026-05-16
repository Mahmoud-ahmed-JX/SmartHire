using AutoMapper;
using SmartHire.Application.Dtos.Auth;
using SmartHire.Application.Dtos.Campaigns;
using SmartHire.Application.Dtos.Candidates;
using SmartHire.Application.Dtos.Companies;
using SmartHire.Domain.Entities.Assessments;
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
               .ForMember(d => d.Skills, o => o.MapFrom(s => s.Skills));
            CreateMap<CandidateSkill, CandidateSkillDto>();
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
            .ForMember(d => d.CompanyName, o => o.MapFrom(s => s.Company.Name));
            CreateMap<HiringCampaign, CampaignDetailDto>()
            .ForMember(d => d.CompanyName, o => o.MapFrom(s => s.Company.Name))
            .ForMember(d => d.RequiredSkills,
            o => o.MapFrom(s => s.Skills.Where(x => x.IsRequired)))
            .ForMember(d => d.PreferredSkills,
            o => o.MapFrom(s => s.Skills.Where(x => !x.IsRequired)));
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
            //CreateMap<CreateAssessmentDto, Assessment>();
            //CreateMap<Assessment, AssessmentDto>();
            //CreateMap<AssessmentSection, AssessmentSectionDto>()
            //.ForMember(d => d.Questions, o => o.MapFrom(s =>
            //s.AssessmentQuestions.Select(aq => aq.Question)));
            //CreateMap<Question, QuestionDto>();
            //CreateMap<QuestionOption, QuestionOptionDto>();
            //CreateMap<CreateQuestionDto, Question>()
            //.ForMember(d => d.Options, o => o.Ignore());
            //CreateMap<CreateOptionDto, QuestionOption>(); 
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
        }
    }
}
