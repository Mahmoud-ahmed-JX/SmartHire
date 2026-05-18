using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartHire.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class FixWarnings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CandidateProgress_CandidateProfileId",
                table: "CandidateProgress");

            migrationBuilder.AlterColumn<decimal>(
                name: "TechnicalScore",
                table: "CandidateProgress",
                type: "decimal(5,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "SoftSkillsScore",
                table: "CandidateProgress",
                type: "decimal(5,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "OverallScore",
                table: "CandidateProgress",
                type: "decimal(5,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(18,2)");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateProgress_CandidateProfileId_RecordedAt",
                table: "CandidateProgress",
                columns: new[] { "CandidateProfileId", "RecordedAt" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_CandidateProgress_CandidateProfileId_RecordedAt",
                table: "CandidateProgress");

            migrationBuilder.AlterColumn<decimal>(
                name: "TechnicalScore",
                table: "CandidateProgress",
                type: "decimal(18,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "SoftSkillsScore",
                table: "CandidateProgress",
                type: "decimal(18,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)");

            migrationBuilder.AlterColumn<decimal>(
                name: "OverallScore",
                table: "CandidateProgress",
                type: "decimal(18,2)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(5,2)");

            migrationBuilder.CreateIndex(
                name: "IX_CandidateProgress_CandidateProfileId",
                table: "CandidateProgress",
                column: "CandidateProfileId");
        }
    }
}
