using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Infrastructure.Presistence;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace SmartHire.Infrastructure.Identity
{
    public static class IdentitySeeder
    {
        public static async Task SeedRolesAsync(RoleManager<IdentityRole<Guid>> rm)
        {
            foreach (var role in new[] { "Admin", "HR", "Candidate" })
                if (!await rm.RoleExistsAsync(role))
                    await rm.CreateAsync(new IdentityRole<Guid> { Name = role });
        }
        public static async Task SeedAdminAsync(
        UserManager<ApplicationUser> um, string email, string password)
        {
            if (await um.FindByEmailAsync(email) is not null) return;
            var admin = new ApplicationUser
            {
                UserName = email,
                Email = email,
                FullName = "System Administrator",
                EmailConfirmed = true
            };
            await um.CreateAsync(admin, password);
            await um.AddToRoleAsync(admin, "Admin");
        }

        /// <summary>
        /// Seeds the Platform Company and links the Admin user to it via an HRProfile.
        /// This allows Admin to use the shared AssessmentService for practice content.
        /// Idempotent — safe to call on every startup.
        /// </summary>
        public static async Task SeedPlatformAsync(
            SmartHireDbContext db,
            UserManager<ApplicationUser> um,
            Guid platformCompanyId,
            string platformCompanyName,
            string industry,
            string companySize,
            string description,
            string adminEmail)
        {
            // 1. Ensure Platform Company exists
            var platformCompany = await db.Companies
                .FirstOrDefaultAsync(c => c.Id == platformCompanyId);

            if (platformCompany is null)
            {
                platformCompany = new Company
                {
                    Id = platformCompanyId,
                    Name = platformCompanyName,
                    Industry = industry,
                    CompanySize = companySize,
                    Description = description,
                    Website = null,
                    LogoFileId = null,
                    CreatedAt = DateTime.UtcNow
                };
                await db.Companies.AddAsync(platformCompany);
                await db.SaveChangesAsync();
            }

            // 2. Ensure Admin user has an HRProfile linked to the Platform Company
            var admin = await um.FindByEmailAsync(adminEmail);
            if (admin is null) return; // Admin not seeded — nothing to link

            var hrProfileExists = await db.HRProfiles
                .AnyAsync(h => h.UserId == admin.Id && h.CompanyId == platformCompanyId);

            if (!hrProfileExists)
            {
                var hrProfile = new HRProfile
                {
                    Id = Guid.NewGuid(),
                    UserId = admin.Id,
                    CompanyId = platformCompanyId,
                    FullName = admin.FullName ?? "System Administrator",
                    JobTitle = "Platform Administrator",
                    CreatedAt = DateTime.UtcNow
                };
                await db.HRProfiles.AddAsync(hrProfile);
                await db.SaveChangesAsync();
            }
        }
    }
}
