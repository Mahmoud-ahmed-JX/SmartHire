using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartHire.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddManualGradingFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsFinalized",
                table: "AssessmentResults",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "HasPendingManualGrading",
                table: "AssessmentAttempts",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<DateTime>(
                name: "GradedAt",
                table: "AssessmentAnswers",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "GradedByHRId",
                table: "AssessmentAnswers",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsManualGradingRequired",
                table: "AssessmentAnswers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsManuallyGraded",
                table: "AssessmentAnswers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "ManualFeedback",
                table: "AssessmentAnswers",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "ManualScore",
                table: "AssessmentAnswers",
                type: "decimal(18,2)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsFinalized",
                table: "AssessmentResults");

            migrationBuilder.DropColumn(
                name: "HasPendingManualGrading",
                table: "AssessmentAttempts");

            migrationBuilder.DropColumn(
                name: "GradedAt",
                table: "AssessmentAnswers");

            migrationBuilder.DropColumn(
                name: "GradedByHRId",
                table: "AssessmentAnswers");

            migrationBuilder.DropColumn(
                name: "IsManualGradingRequired",
                table: "AssessmentAnswers");

            migrationBuilder.DropColumn(
                name: "IsManuallyGraded",
                table: "AssessmentAnswers");

            migrationBuilder.DropColumn(
                name: "ManualFeedback",
                table: "AssessmentAnswers");

            migrationBuilder.DropColumn(
                name: "ManualScore",
                table: "AssessmentAnswers");
        }
    }
}
