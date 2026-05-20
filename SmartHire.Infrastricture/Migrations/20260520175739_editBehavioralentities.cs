using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartHire.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class editBehavioralentities : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "MaxAllowedCameraViolations",
                table: "ThresholdRuleSets",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "IntegrityStatus",
                table: "CandidateRankingResults",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "CameraViolationCount",
                table: "AssessmentAttempts",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "CameraDetectionEnabled",
                table: "AntiCheatConfigs",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "MaxCameraViolations",
                table: "AntiCheatConfigs",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<bool>(
                name: "RequireCameraOn",
                table: "AntiCheatConfigs",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MaxAllowedCameraViolations",
                table: "ThresholdRuleSets");

            migrationBuilder.DropColumn(
                name: "IntegrityStatus",
                table: "CandidateRankingResults");

            migrationBuilder.DropColumn(
                name: "CameraViolationCount",
                table: "AssessmentAttempts");

            migrationBuilder.DropColumn(
                name: "CameraDetectionEnabled",
                table: "AntiCheatConfigs");

            migrationBuilder.DropColumn(
                name: "MaxCameraViolations",
                table: "AntiCheatConfigs");

            migrationBuilder.DropColumn(
                name: "RequireCameraOn",
                table: "AntiCheatConfigs");
        }
    }
}
