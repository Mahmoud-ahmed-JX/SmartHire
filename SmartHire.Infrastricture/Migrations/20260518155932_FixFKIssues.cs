using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartHire.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class FixFKIssues : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AntiCheatConfigs_Assessments_AssessmentId",
                table: "AntiCheatConfigs");

            migrationBuilder.DropForeignKey(
                name: "FK_AntiCheatConfigs_HiringCampaigns_CampaignId",
                table: "AntiCheatConfigs");

            migrationBuilder.DropForeignKey(
                name: "FK_ApplicationStatusHistory_JobApplications_JobApplicationId",
                table: "ApplicationStatusHistory");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentAnswers_AssessmentAttempts_AttemptId",
                table: "AssessmentAnswers");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentQuestions_AssessmentSections_AssessmentSectionId",
                table: "AssessmentQuestions");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentResults_AssessmentAttempts_AttemptId",
                table: "AssessmentResults");

            migrationBuilder.DropForeignKey(
                name: "FK_Assessments_HRProfiles_CreatedById",
                table: "Assessments");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentSectionResults_AssessmentAttempts_AttemptId",
                table: "AssessmentSectionResults");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentSections_Assessments_AssessmentId",
                table: "AssessmentSections");

            migrationBuilder.DropForeignKey(
                name: "FK_BehavioralFlags_AssessmentAttempts_AttemptId",
                table: "BehavioralFlags");

            migrationBuilder.DropForeignKey(
                name: "FK_BehaviorEvents_AssessmentAttempts_AttemptId",
                table: "BehaviorEvents");

            migrationBuilder.DropForeignKey(
                name: "FK_CampaignAssessments_HiringCampaigns_CampaignId",
                table: "CampaignAssessments");

            migrationBuilder.DropForeignKey(
                name: "FK_CampaignSkills_HiringCampaigns_CampaignId",
                table: "CampaignSkills");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateDocuments_CandidateProfiles_CandidateProfileId",
                table: "CandidateDocuments");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateEducation_CandidateProfiles_CandidateProfileId",
                table: "CandidateEducation");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateExperience_CandidateProfiles_CandidateProfileId",
                table: "CandidateExperience");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateProgress_CandidateProfiles_CandidateProfileId",
                table: "CandidateProgress");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateReadinessScores_CandidateProfiles_CandidateProfileId",
                table: "CandidateReadinessScores");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateRecommendations_CandidateProfiles_CandidateProfileId",
                table: "CandidateRecommendations");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateSettings_CandidateProfiles_CandidateProfileId",
                table: "CandidateSettings");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateSkillGaps_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkillGaps");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateSkills_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkills");

            migrationBuilder.DropForeignKey(
                name: "FK_Companies_StoredFiles_LogoId",
                table: "Companies");

            migrationBuilder.DropForeignKey(
                name: "FK_CompanySettings_Companies_CompanyId",
                table: "CompanySettings");

            migrationBuilder.DropForeignKey(
                name: "FK_ExtractedQuestionDrafts_PdfExtractionJobs_PdfExtractionJobId",
                table: "ExtractedQuestionDrafts");

            migrationBuilder.DropForeignKey(
                name: "FK_JobApplications_CandidateDocuments_CVDocumentId",
                table: "JobApplications");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_AspNetUsers_UserId",
                table: "Notifications");

            migrationBuilder.DropForeignKey(
                name: "FK_QuestionOptions_Questions_QuestionId",
                table: "QuestionOptions");

            migrationBuilder.DropForeignKey(
                name: "FK_ThresholdRules_ThresholdRuleSets_ThresholdRuleSetId",
                table: "ThresholdRules");

            migrationBuilder.DropForeignKey(
                name: "FK_ThresholdRuleSets_HiringCampaigns_CampaignId",
                table: "ThresholdRuleSets");

            migrationBuilder.DropIndex(
                name: "IX_RefreshTokens_UserId",
                table: "RefreshTokens");

            migrationBuilder.DropIndex(
                name: "IX_ExtractedQuestionDrafts_PdfExtractionJobId",
                table: "ExtractedQuestionDrafts");

            migrationBuilder.DropIndex(
                name: "IX_Companies_LogoId",
                table: "Companies");

            migrationBuilder.DropIndex(
                name: "IX_CandidateSkillGaps_CandidateProfileId",
                table: "CandidateSkillGaps");

            migrationBuilder.DropIndex(
                name: "IX_CandidateRecommendations_CandidateProfileId",
                table: "CandidateRecommendations");

            migrationBuilder.DropIndex(
                name: "IX_CandidateExperience_CandidateProfileId",
                table: "CandidateExperience");

            migrationBuilder.DropIndex(
                name: "IX_CandidateEducation_CandidateProfileId",
                table: "CandidateEducation");

            migrationBuilder.DropIndex(
                name: "IX_Assessments_CreatedById",
                table: "Assessments");

            migrationBuilder.DropIndex(
                name: "IX_AssessmentAttempts_AssessmentId",
                table: "AssessmentAttempts");

            migrationBuilder.DropIndex(
                name: "IX_AssessmentAttempts_CampaignId_Status",
                table: "AssessmentAttempts");

            migrationBuilder.DropIndex(
                name: "IX_ApplicationStatusHistory_JobApplicationId",
                table: "ApplicationStatusHistory");

            migrationBuilder.DropColumn(
                name: "LogoId",
                table: "Companies");

            migrationBuilder.DropColumn(
                name: "CreatedById",
                table: "Assessments");

            migrationBuilder.AlterColumn<string>(
                name: "OriginalFileName",
                table: "StoredFiles",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "ContentType",
                table: "StoredFiles",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "ReplacedByTokenHash",
                table: "RefreshTokens",
                type: "nvarchar(512)",
                maxLength: 512,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "CreatedByIp",
                table: "RefreshTokens",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Topic",
                table: "Questions",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "ImageUrl",
                table: "Questions",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Explanation",
                table: "Questions",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Text",
                table: "QuestionOptions",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "ErrorMessage",
                table: "PdfExtractionJobs",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "Notifications",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "Notifications",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "CoverLetterText",
                table: "JobApplications",
                type: "nvarchar(4000)",
                maxLength: 4000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "JobTitle",
                table: "HRProfiles",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "FullName",
                table: "HRProfiles",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Location",
                table: "HiringCampaigns",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EducationLevel",
                table: "HiringCampaigns",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Department",
                table: "HiringCampaigns",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SuggestedCorrectAnswer",
                table: "ExtractedQuestionDrafts",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EmailFromName",
                table: "CompanySettings",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "DefaultTimeZone",
                table: "CompanySettings",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "DefaultLanguage",
                table: "CompanySettings",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "BrandingPrimaryColor",
                table: "CompanySettings",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Website",
                table: "Companies",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Industry",
                table: "Companies",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "Companies",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "CompanySize",
                table: "Companies",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Level",
                table: "CandidateSkills",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SkillName",
                table: "CandidateSkillGaps",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "RecommendationText",
                table: "CandidateSkillGaps",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "TimeZone",
                table: "CandidateSettings",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Language",
                table: "CandidateSettings",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "DateFormat",
                table: "CandidateSettings",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "CandidateRecommendations",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "RelatedSkill",
                table: "CandidateRecommendations",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Body",
                table: "CandidateRecommendations",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "TargetRole",
                table: "CandidateReadinessScores",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SkillLevel",
                table: "CandidateProfiles",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Phone",
                table: "CandidateProfiles",
                type: "nvarchar(30)",
                maxLength: 30,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Location",
                table: "CandidateProfiles",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Position",
                table: "CandidateExperience",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "CandidateExperience",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Company",
                table: "CandidateExperience",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Institution",
                table: "CandidateEducation",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "FieldOfStudy",
                table: "CandidateEducation",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "CandidateEducation",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Degree",
                table: "CandidateEducation",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "SkillName",
                table: "CampaignSkills",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "FlagType",
                table: "BehavioralFlags",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "BehavioralFlags",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AssessmentSections",
                type: "nvarchar(150)",
                maxLength: 150,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Instructions",
                table: "Assessments",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "Assessments",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<bool>(
                name: "IsActive",
                table: "AspNetUsers",
                type: "bit",
                nullable: false,
                defaultValue: true,
                oldClrType: typeof(bool),
                oldType: "bit");

            migrationBuilder.AlterColumn<string>(
                name: "Reason",
                table: "ApplicationStatusHistory",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StoredFiles_UploadedByUserId_OwnerType",
                table: "StoredFiles",
                columns: new[] { "UploadedByUserId", "OwnerType" });

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_UserId_RevokedAt",
                table: "RefreshTokens",
                columns: new[] { "UserId", "RevokedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_HiringCampaigns_ApplicationDeadline",
                table: "HiringCampaigns",
                column: "ApplicationDeadline");

            migrationBuilder.CreateIndex(
                name: "IX_ExtractedQuestionDrafts_PdfExtractionJobId_IsSelected",
                table: "ExtractedQuestionDrafts",
                columns: new[] { "PdfExtractionJobId", "IsSelected" });

            migrationBuilder.CreateIndex(
                name: "IX_Companies_LogoFileId",
                table: "Companies",
                column: "LogoFileId");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateSkillGaps_CandidateProfileId_SkillName",
                table: "CandidateSkillGaps",
                columns: new[] { "CandidateProfileId", "SkillName" });

            migrationBuilder.CreateIndex(
                name: "IX_CandidateRecommendations_CandidateProfileId_IsDismissed_Priority",
                table: "CandidateRecommendations",
                columns: new[] { "CandidateProfileId", "IsDismissed", "Priority" });

            migrationBuilder.CreateIndex(
                name: "IX_CandidateExperience_CandidateProfileId_StartDate",
                table: "CandidateExperience",
                columns: new[] { "CandidateProfileId", "StartDate" });

            migrationBuilder.CreateIndex(
                name: "IX_CandidateEducation_CandidateProfileId_StartDate",
                table: "CandidateEducation",
                columns: new[] { "CandidateProfileId", "StartDate" });

            migrationBuilder.CreateIndex(
                name: "IX_Assessments_CreatedByHRId",
                table: "Assessments",
                column: "CreatedByHRId");

            migrationBuilder.CreateIndex(
                name: "IX_AssessmentAttempts_AssessmentId_CampaignId",
                table: "AssessmentAttempts",
                columns: new[] { "AssessmentId", "CampaignId" });

            migrationBuilder.CreateIndex(
                name: "IX_ApplicationStatusHistory_JobApplicationId_ChangedAt",
                table: "ApplicationStatusHistory",
                columns: new[] { "JobApplicationId", "ChangedAt" });

            migrationBuilder.AddForeignKey(
                name: "FK_AntiCheatConfigs_Assessments_AssessmentId",
                table: "AntiCheatConfigs",
                column: "AssessmentId",
                principalTable: "Assessments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AntiCheatConfigs_HiringCampaigns_CampaignId",
                table: "AntiCheatConfigs",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ApplicationStatusHistory_JobApplications_JobApplicationId",
                table: "ApplicationStatusHistory",
                column: "JobApplicationId",
                principalTable: "JobApplications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentAnswers_AssessmentAttempts_AttemptId",
                table: "AssessmentAnswers",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentQuestions_AssessmentSections_AssessmentSectionId",
                table: "AssessmentQuestions",
                column: "AssessmentSectionId",
                principalTable: "AssessmentSections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentResults_AssessmentAttempts_AttemptId",
                table: "AssessmentResults",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Assessments_HRProfiles_CreatedByHRId",
                table: "Assessments",
                column: "CreatedByHRId",
                principalTable: "HRProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentSectionResults_AssessmentAttempts_AttemptId",
                table: "AssessmentSectionResults",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentSections_Assessments_AssessmentId",
                table: "AssessmentSections",
                column: "AssessmentId",
                principalTable: "Assessments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_BehavioralFlags_AssessmentAttempts_AttemptId",
                table: "BehavioralFlags",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_BehaviorEvents_AssessmentAttempts_AttemptId",
                table: "BehaviorEvents",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CampaignAssessments_HiringCampaigns_CampaignId",
                table: "CampaignAssessments",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CampaignSkills_HiringCampaigns_CampaignId",
                table: "CampaignSkills",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateDocuments_CandidateProfiles_CandidateProfileId",
                table: "CandidateDocuments",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateEducation_CandidateProfiles_CandidateProfileId",
                table: "CandidateEducation",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateExperience_CandidateProfiles_CandidateProfileId",
                table: "CandidateExperience",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateProgress_CandidateProfiles_CandidateProfileId",
                table: "CandidateProgress",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateReadinessScores_CandidateProfiles_CandidateProfileId",
                table: "CandidateReadinessScores",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateRecommendations_CandidateProfiles_CandidateProfileId",
                table: "CandidateRecommendations",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateSettings_CandidateProfiles_CandidateProfileId",
                table: "CandidateSettings",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateSkillGaps_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkillGaps",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateSkills_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkills",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_Companies_StoredFiles_LogoFileId",
                table: "Companies",
                column: "LogoFileId",
                principalTable: "StoredFiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_CompanySettings_Companies_CompanyId",
                table: "CompanySettings",
                column: "CompanyId",
                principalTable: "Companies",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ExtractedQuestionDrafts_PdfExtractionJobs_PdfExtractionJobId",
                table: "ExtractedQuestionDrafts",
                column: "PdfExtractionJobId",
                principalTable: "PdfExtractionJobs",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_JobApplications_CandidateDocuments_CVDocumentId",
                table: "JobApplications",
                column: "CVDocumentId",
                principalTable: "CandidateDocuments",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_AspNetUsers_UserId",
                table: "Notifications",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_QuestionOptions_Questions_QuestionId",
                table: "QuestionOptions",
                column: "QuestionId",
                principalTable: "Questions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ThresholdRules_ThresholdRuleSets_ThresholdRuleSetId",
                table: "ThresholdRules",
                column: "ThresholdRuleSetId",
                principalTable: "ThresholdRuleSets",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_ThresholdRuleSets_HiringCampaigns_CampaignId",
                table: "ThresholdRuleSets",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AntiCheatConfigs_Assessments_AssessmentId",
                table: "AntiCheatConfigs");

            migrationBuilder.DropForeignKey(
                name: "FK_AntiCheatConfigs_HiringCampaigns_CampaignId",
                table: "AntiCheatConfigs");

            migrationBuilder.DropForeignKey(
                name: "FK_ApplicationStatusHistory_JobApplications_JobApplicationId",
                table: "ApplicationStatusHistory");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentAnswers_AssessmentAttempts_AttemptId",
                table: "AssessmentAnswers");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentQuestions_AssessmentSections_AssessmentSectionId",
                table: "AssessmentQuestions");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentResults_AssessmentAttempts_AttemptId",
                table: "AssessmentResults");

            migrationBuilder.DropForeignKey(
                name: "FK_Assessments_HRProfiles_CreatedByHRId",
                table: "Assessments");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentSectionResults_AssessmentAttempts_AttemptId",
                table: "AssessmentSectionResults");

            migrationBuilder.DropForeignKey(
                name: "FK_AssessmentSections_Assessments_AssessmentId",
                table: "AssessmentSections");

            migrationBuilder.DropForeignKey(
                name: "FK_BehavioralFlags_AssessmentAttempts_AttemptId",
                table: "BehavioralFlags");

            migrationBuilder.DropForeignKey(
                name: "FK_BehaviorEvents_AssessmentAttempts_AttemptId",
                table: "BehaviorEvents");

            migrationBuilder.DropForeignKey(
                name: "FK_CampaignAssessments_HiringCampaigns_CampaignId",
                table: "CampaignAssessments");

            migrationBuilder.DropForeignKey(
                name: "FK_CampaignSkills_HiringCampaigns_CampaignId",
                table: "CampaignSkills");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateDocuments_CandidateProfiles_CandidateProfileId",
                table: "CandidateDocuments");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateEducation_CandidateProfiles_CandidateProfileId",
                table: "CandidateEducation");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateExperience_CandidateProfiles_CandidateProfileId",
                table: "CandidateExperience");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateProgress_CandidateProfiles_CandidateProfileId",
                table: "CandidateProgress");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateReadinessScores_CandidateProfiles_CandidateProfileId",
                table: "CandidateReadinessScores");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateRecommendations_CandidateProfiles_CandidateProfileId",
                table: "CandidateRecommendations");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateSettings_CandidateProfiles_CandidateProfileId",
                table: "CandidateSettings");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateSkillGaps_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkillGaps");

            migrationBuilder.DropForeignKey(
                name: "FK_CandidateSkills_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkills");

            migrationBuilder.DropForeignKey(
                name: "FK_Companies_StoredFiles_LogoFileId",
                table: "Companies");

            migrationBuilder.DropForeignKey(
                name: "FK_CompanySettings_Companies_CompanyId",
                table: "CompanySettings");

            migrationBuilder.DropForeignKey(
                name: "FK_ExtractedQuestionDrafts_PdfExtractionJobs_PdfExtractionJobId",
                table: "ExtractedQuestionDrafts");

            migrationBuilder.DropForeignKey(
                name: "FK_JobApplications_CandidateDocuments_CVDocumentId",
                table: "JobApplications");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_AspNetUsers_UserId",
                table: "Notifications");

            migrationBuilder.DropForeignKey(
                name: "FK_QuestionOptions_Questions_QuestionId",
                table: "QuestionOptions");

            migrationBuilder.DropForeignKey(
                name: "FK_ThresholdRules_ThresholdRuleSets_ThresholdRuleSetId",
                table: "ThresholdRules");

            migrationBuilder.DropForeignKey(
                name: "FK_ThresholdRuleSets_HiringCampaigns_CampaignId",
                table: "ThresholdRuleSets");

            migrationBuilder.DropIndex(
                name: "IX_StoredFiles_UploadedByUserId_OwnerType",
                table: "StoredFiles");

            migrationBuilder.DropIndex(
                name: "IX_RefreshTokens_UserId_RevokedAt",
                table: "RefreshTokens");

            migrationBuilder.DropIndex(
                name: "IX_HiringCampaigns_ApplicationDeadline",
                table: "HiringCampaigns");

            migrationBuilder.DropIndex(
                name: "IX_ExtractedQuestionDrafts_PdfExtractionJobId_IsSelected",
                table: "ExtractedQuestionDrafts");

            migrationBuilder.DropIndex(
                name: "IX_Companies_LogoFileId",
                table: "Companies");

            migrationBuilder.DropIndex(
                name: "IX_CandidateSkillGaps_CandidateProfileId_SkillName",
                table: "CandidateSkillGaps");

            migrationBuilder.DropIndex(
                name: "IX_CandidateRecommendations_CandidateProfileId_IsDismissed_Priority",
                table: "CandidateRecommendations");

            migrationBuilder.DropIndex(
                name: "IX_CandidateExperience_CandidateProfileId_StartDate",
                table: "CandidateExperience");

            migrationBuilder.DropIndex(
                name: "IX_CandidateEducation_CandidateProfileId_StartDate",
                table: "CandidateEducation");

            migrationBuilder.DropIndex(
                name: "IX_Assessments_CreatedByHRId",
                table: "Assessments");

            migrationBuilder.DropIndex(
                name: "IX_AssessmentAttempts_AssessmentId_CampaignId",
                table: "AssessmentAttempts");

            migrationBuilder.DropIndex(
                name: "IX_ApplicationStatusHistory_JobApplicationId_ChangedAt",
                table: "ApplicationStatusHistory");

            migrationBuilder.AlterColumn<string>(
                name: "OriginalFileName",
                table: "StoredFiles",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(300)",
                oldMaxLength: 300);

            migrationBuilder.AlterColumn<string>(
                name: "ContentType",
                table: "StoredFiles",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AlterColumn<string>(
                name: "ReplacedByTokenHash",
                table: "RefreshTokens",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(512)",
                oldMaxLength: 512,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "CreatedByIp",
                table: "RefreshTokens",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Topic",
                table: "Questions",
                type: "nvarchar(450)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "ImageUrl",
                table: "Questions",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(500)",
                oldMaxLength: 500,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Explanation",
                table: "Questions",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Text",
                table: "QuestionOptions",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000);

            migrationBuilder.AlterColumn<string>(
                name: "ErrorMessage",
                table: "PdfExtractionJobs",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "Notifications",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "Notifications",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000);

            migrationBuilder.AlterColumn<string>(
                name: "CoverLetterText",
                table: "JobApplications",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(4000)",
                oldMaxLength: 4000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "JobTitle",
                table: "HRProfiles",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "FullName",
                table: "HRProfiles",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "Location",
                table: "HiringCampaigns",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EducationLevel",
                table: "HiringCampaigns",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Department",
                table: "HiringCampaigns",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SuggestedCorrectAnswer",
                table: "ExtractedQuestionDrafts",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "EmailFromName",
                table: "CompanySettings",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "DefaultTimeZone",
                table: "CompanySettings",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "DefaultLanguage",
                table: "CompanySettings",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "BrandingPrimaryColor",
                table: "CompanySettings",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Website",
                table: "Companies",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(300)",
                oldMaxLength: 300,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Industry",
                table: "Companies",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "Companies",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "CompanySize",
                table: "Companies",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AddColumn<Guid>(
                name: "LogoId",
                table: "Companies",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Level",
                table: "CandidateSkills",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SkillName",
                table: "CandidateSkillGaps",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AlterColumn<string>(
                name: "RecommendationText",
                table: "CandidateSkillGaps",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000);

            migrationBuilder.AlterColumn<string>(
                name: "TimeZone",
                table: "CandidateSettings",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "Language",
                table: "CandidateSettings",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "DateFormat",
                table: "CandidateSettings",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30);

            migrationBuilder.AlterColumn<string>(
                name: "Title",
                table: "CandidateRecommendations",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<string>(
                name: "RelatedSkill",
                table: "CandidateRecommendations",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Body",
                table: "CandidateRecommendations",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000);

            migrationBuilder.AlterColumn<string>(
                name: "TargetRole",
                table: "CandidateReadinessScores",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "SkillLevel",
                table: "CandidateProfiles",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Phone",
                table: "CandidateProfiles",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(30)",
                oldMaxLength: 30,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Location",
                table: "CandidateProfiles",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Position",
                table: "CandidateExperience",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "CandidateExperience",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Company",
                table: "CandidateExperience",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<string>(
                name: "Institution",
                table: "CandidateEducation",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<string>(
                name: "FieldOfStudy",
                table: "CandidateEducation",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "CandidateEducation",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Degree",
                table: "CandidateEducation",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AlterColumn<string>(
                name: "SkillName",
                table: "CampaignSkills",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "FlagType",
                table: "BehavioralFlags",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "BehavioralFlags",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AssessmentSections",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(150)",
                oldMaxLength: 150);

            migrationBuilder.AlterColumn<string>(
                name: "Instructions",
                table: "Assessments",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(2000)",
                oldMaxLength: 2000,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Description",
                table: "Assessments",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "CreatedById",
                table: "Assessments",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AlterColumn<bool>(
                name: "IsActive",
                table: "AspNetUsers",
                type: "bit",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "bit",
                oldDefaultValue: true);

            migrationBuilder.AlterColumn<string>(
                name: "Reason",
                table: "ApplicationStatusHistory",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(1000)",
                oldMaxLength: 1000,
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_RefreshTokens_UserId",
                table: "RefreshTokens",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_ExtractedQuestionDrafts_PdfExtractionJobId",
                table: "ExtractedQuestionDrafts",
                column: "PdfExtractionJobId");

            migrationBuilder.CreateIndex(
                name: "IX_Companies_LogoId",
                table: "Companies",
                column: "LogoId");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateSkillGaps_CandidateProfileId",
                table: "CandidateSkillGaps",
                column: "CandidateProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateRecommendations_CandidateProfileId",
                table: "CandidateRecommendations",
                column: "CandidateProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateExperience_CandidateProfileId",
                table: "CandidateExperience",
                column: "CandidateProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateEducation_CandidateProfileId",
                table: "CandidateEducation",
                column: "CandidateProfileId");

            migrationBuilder.CreateIndex(
                name: "IX_Assessments_CreatedById",
                table: "Assessments",
                column: "CreatedById");

            migrationBuilder.CreateIndex(
                name: "IX_AssessmentAttempts_AssessmentId",
                table: "AssessmentAttempts",
                column: "AssessmentId");

            migrationBuilder.CreateIndex(
                name: "IX_AssessmentAttempts_CampaignId_Status",
                table: "AssessmentAttempts",
                columns: new[] { "CampaignId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_ApplicationStatusHistory_JobApplicationId",
                table: "ApplicationStatusHistory",
                column: "JobApplicationId");

            migrationBuilder.AddForeignKey(
                name: "FK_AntiCheatConfigs_Assessments_AssessmentId",
                table: "AntiCheatConfigs",
                column: "AssessmentId",
                principalTable: "Assessments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AntiCheatConfigs_HiringCampaigns_CampaignId",
                table: "AntiCheatConfigs",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ApplicationStatusHistory_JobApplications_JobApplicationId",
                table: "ApplicationStatusHistory",
                column: "JobApplicationId",
                principalTable: "JobApplications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentAnswers_AssessmentAttempts_AttemptId",
                table: "AssessmentAnswers",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentQuestions_AssessmentSections_AssessmentSectionId",
                table: "AssessmentQuestions",
                column: "AssessmentSectionId",
                principalTable: "AssessmentSections",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentResults_AssessmentAttempts_AttemptId",
                table: "AssessmentResults",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Assessments_HRProfiles_CreatedById",
                table: "Assessments",
                column: "CreatedById",
                principalTable: "HRProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentSectionResults_AssessmentAttempts_AttemptId",
                table: "AssessmentSectionResults",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_AssessmentSections_Assessments_AssessmentId",
                table: "AssessmentSections",
                column: "AssessmentId",
                principalTable: "Assessments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_BehavioralFlags_AssessmentAttempts_AttemptId",
                table: "BehavioralFlags",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_BehaviorEvents_AssessmentAttempts_AttemptId",
                table: "BehaviorEvents",
                column: "AttemptId",
                principalTable: "AssessmentAttempts",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CampaignAssessments_HiringCampaigns_CampaignId",
                table: "CampaignAssessments",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CampaignSkills_HiringCampaigns_CampaignId",
                table: "CampaignSkills",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateDocuments_CandidateProfiles_CandidateProfileId",
                table: "CandidateDocuments",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateEducation_CandidateProfiles_CandidateProfileId",
                table: "CandidateEducation",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateExperience_CandidateProfiles_CandidateProfileId",
                table: "CandidateExperience",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateProgress_CandidateProfiles_CandidateProfileId",
                table: "CandidateProgress",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateReadinessScores_CandidateProfiles_CandidateProfileId",
                table: "CandidateReadinessScores",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateRecommendations_CandidateProfiles_CandidateProfileId",
                table: "CandidateRecommendations",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateSettings_CandidateProfiles_CandidateProfileId",
                table: "CandidateSettings",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateSkillGaps_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkillGaps",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CandidateSkills_CandidateProfiles_CandidateProfileId",
                table: "CandidateSkills",
                column: "CandidateProfileId",
                principalTable: "CandidateProfiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Companies_StoredFiles_LogoId",
                table: "Companies",
                column: "LogoId",
                principalTable: "StoredFiles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_CompanySettings_Companies_CompanyId",
                table: "CompanySettings",
                column: "CompanyId",
                principalTable: "Companies",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ExtractedQuestionDrafts_PdfExtractionJobs_PdfExtractionJobId",
                table: "ExtractedQuestionDrafts",
                column: "PdfExtractionJobId",
                principalTable: "PdfExtractionJobs",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_JobApplications_CandidateDocuments_CVDocumentId",
                table: "JobApplications",
                column: "CVDocumentId",
                principalTable: "CandidateDocuments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_AspNetUsers_UserId",
                table: "Notifications",
                column: "UserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_QuestionOptions_Questions_QuestionId",
                table: "QuestionOptions",
                column: "QuestionId",
                principalTable: "Questions",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ThresholdRules_ThresholdRuleSets_ThresholdRuleSetId",
                table: "ThresholdRules",
                column: "ThresholdRuleSetId",
                principalTable: "ThresholdRuleSets",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_ThresholdRuleSets_HiringCampaigns_CampaignId",
                table: "ThresholdRuleSets",
                column: "CampaignId",
                principalTable: "HiringCampaigns",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
