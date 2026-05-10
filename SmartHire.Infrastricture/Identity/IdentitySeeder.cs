using Microsoft.AspNetCore.Identity;
using SmartHire.Domain.Entities.Identity;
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
    }

 }
