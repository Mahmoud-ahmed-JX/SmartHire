using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Domain.Enums;
using SmartHire.Infrastructure.Presistence;

namespace SmartHire.Infrastructure.Identity;

/// <summary>
/// Seeds realistic test data (companies, HR users, candidates, campaigns,
/// assessments, and applications) for development/testing. Idempotent.
/// </summary>
public static class DataSeeder
{
    private const string DefaultPassword = "Test@1234!";

    public static async Task SeedAsync(SmartHireDbContext db, UserManager<ApplicationUser> um)
    {
        // Already seeded — skip (check campaigns, not companies, to avoid partial-seed false positives)
        if (await db.HiringCampaigns.AnyAsync())
        {
            Console.WriteLine("[DataSeeder] Data already seeded — skipping.");
            return;
        }
        Console.WriteLine("[DataSeeder] Seeding demo data...");

        var now = DateTime.UtcNow;

        // ── Companies ─────────────────────────────────────────────────────────
        var companies = new[]
        {
            new Company { Id = Guid.NewGuid(), Name = "TechNova Inc.", Industry = "Technology", CompanySize = "51-200 employees", Description = "A fast-growing SaaS company building developer tools.", Website = "https://technova.io", CreatedAt = now },
            new Company { Id = Guid.NewGuid(), Name = "FinBridge Group", Industry = "Finance", CompanySize = "201-500 employees", Description = "Leading fintech firm specializing in payment infrastructure.", Website = "https://finbridge.com", CreatedAt = now },
            new Company { Id = Guid.NewGuid(), Name = "HealthPlus Solutions", Industry = "Healthcare", CompanySize = "11-50 employees", Description = "Digital health startup improving patient outcomes with AI.", Website = "https://healthplus.io", CreatedAt = now },
            new Company { Id = Guid.NewGuid(), Name = "GreenLeaf Consulting", Industry = "Consulting", CompanySize = "1-10 employees", Description = "Boutique sustainability consulting firm.", Website = "https://greenleaf.co", CreatedAt = now },
        };
        await db.Companies.AddRangeAsync(companies);
        await db.SaveChangesAsync();

        // ── HR Users ─────────────────────────────────────────────────────────
        var hrData = new[]
        {
            ("Sarah Mitchell", "sarah.hr@technova.io",   companies[0].Id, "Head of Engineering Recruitment"),
            ("James Park",     "james.hr@finbridge.com", companies[1].Id, "Talent Acquisition Lead"),
            ("Aisha Okafor",   "aisha.hr@healthplus.io", companies[2].Id, "HR Manager"),
            ("Luca Ferrari",   "luca.hr@greenleaf.co",   companies[3].Id, "HR Director"),
        };

        var hrProfiles = new List<HRProfile>();
        foreach (var (fullName, email, companyId, jobTitle) in hrData)
        {
            if (await um.FindByEmailAsync(email) is not null) continue;
            var user = new ApplicationUser { UserName = email, Email = email, FullName = fullName, EmailConfirmed = true, CreatedAt = now };
            var result = await um.CreateAsync(user, DefaultPassword);
            if (!result.Succeeded) continue;
            await um.AddToRoleAsync(user, "HR");
            hrProfiles.Add(new HRProfile { Id = Guid.NewGuid(), UserId = user.Id, CompanyId = companyId, FullName = fullName, JobTitle = jobTitle, CreatedAt = now });
        }
        await db.HRProfiles.AddRangeAsync(hrProfiles);
        await db.SaveChangesAsync();

        // ── Candidate Users ───────────────────────────────────────────────────
        var candidateData = new[]
        {
            ("Alex Johnson",    "alex.johnson@gmail.com",    "Cairo, Egypt",          "Intermediate", new[] { "React", "TypeScript", "Node.js", "GraphQL" }),
            ("Maria Gonzalez",  "maria.g@outlook.com",       "Riyadh, Saudi Arabia",  "Advanced",     new[] { "Python", "Django", "PostgreSQL", "Redis" }),
            ("Omar Hassan",     "omar.hassan@yahoo.com",     "Dubai, UAE",            "Intermediate", new[] { "Java", "Spring Boot", "Kubernetes", "Docker" }),
            ("Priya Sharma",    "priya.sharma@gmail.com",    "Remote",                "Advanced",     new[] { "Machine Learning", "Python", "TensorFlow", "SQL" }),
            ("Jake Williams",   "jake.w@proton.me",          "Alexandria, Egypt",     "Beginner",     new[] { "HTML", "CSS", "JavaScript", "React" }),
            ("Sofia Andersen",  "sofia.andersen@gmail.com",  "Copenhagen, Denmark",   "Advanced",     new[] { "iOS", "Swift", "SwiftUI", "Objective-C" }),
            ("Khalid Al-Rashid","khalid.alrashid@gmail.com", "Jeddah, Saudi Arabia",  "Intermediate", new[] { "C#", ".NET", "Azure", "SQL Server" }),
            ("Chen Wei",        "chen.wei@gmail.com",        "Shanghai, China",       "Advanced",     new[] { "Go", "Kubernetes", "Terraform", "AWS" }),
        };

        var candidateProfiles = new List<CandidateProfile>();
        foreach (var (fullName, email, location, level, skills) in candidateData)
        {
            if (await um.FindByEmailAsync(email) is not null) continue;
            var parts = fullName.Split(' ', 2);
            var user = new ApplicationUser { UserName = email, Email = email, FullName = fullName, EmailConfirmed = true, CreatedAt = now };
            var result = await um.CreateAsync(user, DefaultPassword);
            if (!result.Succeeded) continue;
            await um.AddToRoleAsync(user, "Candidate");
            var cp = new CandidateProfile
            {
                Id = Guid.NewGuid(), UserId = user.Id,
                FirstName = parts[0], LastName = parts.Length > 1 ? parts[1] : "",
                Location = location, SkillLevel = level,
                ProfessionalSummary = $"Experienced {level.ToLower()} developer with expertise in {string.Join(", ", skills[..Math.Min(2, skills.Length)])}.",
                CreatedAt = now,
                Skills = skills.Select((s, i) => new CandidateSkill { Id = Guid.NewGuid(), SkillName = s, Level = level, CreatedAt = now }).ToList(),
            };
            candidateProfiles.Add(cp);
        }
        await db.CandidateProfiles.AddRangeAsync(candidateProfiles);
        await db.SaveChangesAsync();

        // ── Assessments ───────────────────────────────────────────────────────
        var techHr = await db.HRProfiles.FirstAsync(h => h.FullName == "Sarah Mitchell");
        var finHr  = await db.HRProfiles.FirstAsync(h => h.FullName == "James Park");
        var hlHr   = await db.HRProfiles.FirstAsync(h => h.FullName == "Aisha Okafor");

        var assessments = new List<Assessment>
        {
            BuildAssessment("Frontend Developer Assessment", "Tests React, TypeScript, and modern CSS skills.", companies[0].Id, techHr.Id, 60, AssessmentDifficulty.Medium, now),
            BuildAssessment("Backend & Systems Assessment", "Covers API design, databases, and distributed systems.", companies[0].Id, techHr.Id, 75, AssessmentDifficulty.Hard, now),
            BuildAssessment("Financial Products Knowledge", "Tests understanding of financial instruments and regulations.", companies[1].Id, finHr.Id, 45, AssessmentDifficulty.Medium, now),
            BuildAssessment("Clinical Informatics Basics", "Covers health data standards and medical terminology.", companies[2].Id, hlHr.Id, 30, AssessmentDifficulty.Easy, now),
        };
        await db.Assessments.AddRangeAsync(assessments);
        await db.SaveChangesAsync();

        // ── Campaigns ─────────────────────────────────────────────────────────
        var campaigns = new List<HiringCampaign>
        {
            // TechNova
            BuildCampaign("Senior Frontend Engineer", "Engineering", EmploymentType.FullTime, WorkMode.Remote, "Remote", companies[0].Id, techHr.Id,
                120_000, 160_000, 4, "Bachelor", "Build scalable frontend products used by 100k+ developers.",
                new[] { "React", "TypeScript", "GraphQL" }, new[] { "Next.js", "Tailwind CSS" }, 60, CampaignStatus.Published, now),

            BuildCampaign("Backend Engineer – Platform", "Engineering", EmploymentType.FullTime, WorkMode.Hybrid, "Cairo, Egypt", companies[0].Id, techHr.Id,
                100_000, 140_000, 3, "Bachelor", "Design and maintain high-throughput microservices.",
                new[] { "C#", ".NET 8", "Docker" }, new[] { "Kubernetes", "RabbitMQ" }, 90, CampaignStatus.Published, now),

            BuildCampaign("DevOps & Infrastructure Lead", "Engineering", EmploymentType.FullTime, WorkMode.Remote, "Remote", companies[0].Id, techHr.Id,
                130_000, 170_000, 2, "Bachelor", "Own cloud infrastructure and CI/CD pipelines.",
                new[] { "Terraform", "AWS", "Kubernetes" }, new[] { "Ansible", "ArgoCD" }, 45, CampaignStatus.Published, now),

            BuildCampaign("Junior React Developer", "Engineering", EmploymentType.FullTime, WorkMode.Onsite, "Cairo, Egypt", companies[0].Id, techHr.Id,
                40_000, 65_000, 5, "Bachelor", "Join our frontend team and ship features users love.",
                new[] { "React", "JavaScript", "CSS" }, new[] { "TypeScript", "Testing Library" }, 30, CampaignStatus.Published, now),

            // FinBridge
            BuildCampaign("Full-Stack Fintech Engineer", "Engineering", EmploymentType.FullTime, WorkMode.Hybrid, "Riyadh, Saudi Arabia", companies[1].Id, finHr.Id,
                95_000, 130_000, 3, "Bachelor", "Build payment processing systems handling millions of transactions.",
                new[] { "Node.js", "PostgreSQL", "REST APIs" }, new[] { "Kafka", "Redis" }, 60, CampaignStatus.Published, now),

            BuildCampaign("Risk & Compliance Analyst", "Operations", EmploymentType.FullTime, WorkMode.Onsite, "Dubai, UAE", companies[1].Id, finHr.Id,
                70_000, 95_000, 2, "Bachelor", "Ensure product compliance with regional financial regulations.",
                new[] { "AML/KYC", "Financial Analysis", "Excel" }, new[] { "SQL", "Python" }, 48, CampaignStatus.Published, now),

            BuildCampaign("Mobile Engineer – iOS", "Engineering", EmploymentType.Contract, WorkMode.Remote, "Remote", companies[1].Id, finHr.Id,
                80_000, 110_000, 1, "Bachelor", "Build the next version of our iOS banking application.",
                new[] { "Swift", "SwiftUI", "XCTest" }, new[] { "Objective-C", "Realm" }, 30, CampaignStatus.Published, now),

            // HealthPlus
            BuildCampaign("Healthcare Data Engineer", "Engineering", EmploymentType.FullTime, WorkMode.Remote, "Remote", companies[2].Id, hlHr.Id,
                85_000, 115_000, 2, "Master", "Build ETL pipelines for electronic health records.",
                new[] { "Python", "SQL", "HL7 FHIR" }, new[] { "Spark", "Airflow" }, 60, CampaignStatus.Published, now),

            BuildCampaign("UX Designer – Patient Apps", "Design", EmploymentType.FullTime, WorkMode.Hybrid, "Alexandria, Egypt", companies[2].Id, hlHr.Id,
                55_000, 80_000, 1, "Bachelor", "Design intuitive patient-facing mobile and web experiences.",
                new[] { "Figma", "User Research", "Prototyping" }, new[] { "Framer", "Accessibility" }, 30, CampaignStatus.Published, now),

            // GreenLeaf
            BuildCampaign("Sustainability Consultant", "Consulting", EmploymentType.FullTime, WorkMode.Hybrid, "Cairo, Egypt", companies[3].Id,
                (await db.HRProfiles.FirstAsync(h => h.FullName == "Luca Ferrari")).Id,
                60_000, 90_000, 2, "Master", "Guide clients through ESG reporting and sustainability strategy.",
                new[] { "ESG Reporting", "Data Analysis", "Stakeholder Management" }, new[] { "GRI Standards", "Carbon Accounting" }, 45, CampaignStatus.Published, now),
        };
        await db.HiringCampaigns.AddRangeAsync(campaigns);
        await db.SaveChangesAsync();

        // Link assessments to campaigns
        var links = new List<CampaignAssessment>
        {
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[0].Id, AssessmentId = assessments[0].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now },
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[1].Id, AssessmentId = assessments[1].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now },
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[4].Id, AssessmentId = assessments[2].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 1, IsActive = true, CreatedAt = now },
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[7].Id, AssessmentId = assessments[3].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now },
        };
        await db.CampaignAssessments.AddRangeAsync(links);
        await db.SaveChangesAsync();

        // ── Applications ──────────────────────────────────────────────────────
        if (candidateProfiles.Count > 0)
        {
            var applications = new List<JobApplication>
            {
                // Alex Johnson applies to Frontend + Backend
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[0].Id, CandidateProfileId = candidateProfiles[0].Id, Status = ApplicationStatus.Shortlisted,     SubmittedAt = now.AddDays(-14), CreatedAt = now.AddDays(-14) },
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[1].Id, CandidateProfileId = candidateProfiles[0].Id, Status = ApplicationStatus.AssessmentPending, SubmittedAt = now.AddDays(-10), CreatedAt = now.AddDays(-10) },
                // Maria Gonzalez applies to Backend + HealthPlus
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[1].Id, CandidateProfileId = candidateProfiles[1].Id, Status = ApplicationStatus.Qualified,         SubmittedAt = now.AddDays(-20), CreatedAt = now.AddDays(-20) },
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[7].Id, CandidateProfileId = candidateProfiles[1].Id, Status = ApplicationStatus.Submitted,         SubmittedAt = now.AddDays(-5),  CreatedAt = now.AddDays(-5)  },
                // Omar Hassan applies to DevOps + FinBridge Mobile
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[2].Id, CandidateProfileId = candidateProfiles[2].Id, Status = ApplicationStatus.Rejected,          SubmittedAt = now.AddDays(-30), CreatedAt = now.AddDays(-30) },
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[6].Id, CandidateProfileId = candidateProfiles[2].Id, Status = ApplicationStatus.Shortlisted,        SubmittedAt = now.AddDays(-12), CreatedAt = now.AddDays(-12) },
                // Priya Sharma applies to HealthPlus + Backend
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[7].Id, CandidateProfileId = candidateProfiles[3].Id, Status = ApplicationStatus.Hired,             SubmittedAt = now.AddDays(-45), CreatedAt = now.AddDays(-45) },
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[1].Id, CandidateProfileId = candidateProfiles[3].Id, Status = ApplicationStatus.AssessmentCompleted,SubmittedAt = now.AddDays(-8),  CreatedAt = now.AddDays(-8)  },
                // Jake Williams applies to Junior Frontend
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[3].Id, CandidateProfileId = candidateProfiles[4].Id, Status = ApplicationStatus.Submitted,         SubmittedAt = now.AddDays(-3),  CreatedAt = now.AddDays(-3)  },
                // Sofia Andersen applies to iOS Mobile
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[6].Id, CandidateProfileId = candidateProfiles[5].Id, Status = ApplicationStatus.Qualified,         SubmittedAt = now.AddDays(-18), CreatedAt = now.AddDays(-18) },
                // Khalid applies to Fintech + Risk
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[4].Id, CandidateProfileId = candidateProfiles[6].Id, Status = ApplicationStatus.Shortlisted,        SubmittedAt = now.AddDays(-22), CreatedAt = now.AddDays(-22) },
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[5].Id, CandidateProfileId = candidateProfiles[6].Id, Status = ApplicationStatus.Submitted,         SubmittedAt = now.AddDays(-7),  CreatedAt = now.AddDays(-7)  },
                // Chen Wei applies to DevOps + Fintech
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[2].Id, CandidateProfileId = candidateProfiles[7].Id, Status = ApplicationStatus.Qualified,         SubmittedAt = now.AddDays(-25), CreatedAt = now.AddDays(-25) },
                new() { Id = Guid.NewGuid(), CampaignId = campaigns[4].Id, CandidateProfileId = candidateProfiles[7].Id, Status = ApplicationStatus.Shortlisted,        SubmittedAt = now.AddDays(-15), CreatedAt = now.AddDays(-15) },
            };
            await db.JobApplications.AddRangeAsync(applications);
            await db.SaveChangesAsync();
        }

        Console.WriteLine("[DataSeeder] Done — 4 companies, 4 HR users, 8 candidates, 10 campaigns, 14 applications.");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static Assessment BuildAssessment(
        string name, string desc, Guid companyId, Guid hrId,
        int duration, AssessmentDifficulty difficulty, DateTime now)
    {
        var section1 = new AssessmentSection
        {
            Id = Guid.NewGuid(), Name = "Core Concepts", Type = SectionType.Technical,
            WeightPercentage = 60, Difficulty = difficulty, OrderIndex = 0, CreatedAt = now,
        };
        var section2 = new AssessmentSection
        {
            Id = Guid.NewGuid(), Name = "Practical Scenarios", Type = SectionType.General,
            WeightPercentage = 40, Difficulty = difficulty, OrderIndex = 1, CreatedAt = now,
        };

        AddMCQs(section1, now, difficulty, 5);
        AddMCQs(section2, now, difficulty, 3);

        return new Assessment
        {
            Id = Guid.NewGuid(), CompanyId = companyId, CreatedByHRId = hrId,
            Name = name, Description = desc, Instructions = "Answer all questions. You can flag questions for review.",
            DurationMinutes = duration, Difficulty = difficulty,
            Status = AssessmentStatus.Published, IsReusable = false, CreatedAt = now,
            Sections = new List<AssessmentSection> { section1, section2 },
        };
    }

    private static void AddMCQs(AssessmentSection section, DateTime now, AssessmentDifficulty difficulty, int count)
    {
        var questions = GenerateSampleQuestions(section.Name, difficulty, count, now);
        for (int i = 0; i < questions.Count; i++)
        {
            section.AssessmentQuestions.Add(new AssessmentQuestion
            {
                Id = Guid.NewGuid(), QuestionId = questions[i].Id, OrderIndex = i, CreatedAt = now, Question = questions[i],
            });
        }
    }

    private static List<Question> GenerateSampleQuestions(string topic, AssessmentDifficulty difficulty, int count, DateTime now)
    {
        var bank = new[]
        {
            ("Which of the following is a principle of SOLID design?", new[] { ("Single Responsibility Principle", true), ("Multiple Inheritance Principle", false), ("Synchronous Operation Principle", false), ("Static Linking Principle", false) }),
            ("What does REST stand for?", new[] { ("Representational State Transfer", true), ("Remote Execution Service Technology", false), ("Reactive Event Streaming Transport", false), ("Resource Endpoint Standard Template", false) }),
            ("Which HTTP status code indicates a resource was created?", new[] { ("201 Created", true), ("200 OK", false), ("204 No Content", false), ("301 Moved Permanently", false) }),
            ("What is the purpose of a database index?", new[] { ("Speed up data retrieval", true), ("Enforce referential integrity", false), ("Encrypt stored data", false), ("Compress table rows", false) }),
            ("Which of these is NOT a JavaScript array method?", new[] { ("append()", true), ("map()", false), ("filter()", false), ("reduce()", false) }),
            ("What does CI/CD stand for?", new[] { ("Continuous Integration / Continuous Delivery", true), ("Code Inspection / Code Deployment", false), ("Central Infrastructure / Container Deployment", false), ("Cloud Integration / Cloud Distribution", false) }),
            ("Which data structure uses LIFO ordering?", new[] { ("Stack", true), ("Queue", false), ("Hash Map", false), ("Linked List", false) }),
            ("What is the time complexity of binary search?", new[] { ("O(log n)", true), ("O(n)", false), ("O(n²)", false), ("O(1)", false) }),
        };

        var result = new List<Question>();
        for (int i = 0; i < Math.Min(count, bank.Length); i++)
        {
            var (text, opts) = bank[i];
            var q = new Question
            {
                Id = Guid.NewGuid(), Text = text, Type = QuestionType.SingleChoice,
                Difficulty = difficulty, ScorePoints = difficulty == AssessmentDifficulty.Hard ? 15 : difficulty == AssessmentDifficulty.Medium ? 10 : 5,
                Category = QuestionCategory.General, CreatedAt = now,
                Options = opts.Select((o, idx) => new QuestionOption { Id = Guid.NewGuid(), Text = o.Item1, IsCorrect = o.Item2, OrderIndex = idx, CreatedAt = now }).ToList(),
            };
            result.Add(q);
        }
        return result;
    }

    private static HiringCampaign BuildCampaign(
        string title, string dept, EmploymentType empType, WorkMode workMode, string location,
        Guid companyId, Guid hrId, decimal salMin, decimal salMax, int positions, string edu,
        string description, string[] requiredSkills, string[] preferredSkills,
        int daysUntilDeadline, CampaignStatus status, DateTime now)
    {
        var campaign = new HiringCampaign
        {
            Id = Guid.NewGuid(), CompanyId = companyId, CreatedByHRId = hrId,
            Title = title, Department = dept, EmploymentType = empType, WorkMode = workMode,
            Location = location, SalaryMin = salMin, SalaryMax = salMax,
            Description = description,
            Responsibilities = $"- Lead {dept.ToLower()} initiatives\n- Collaborate with cross-functional teams\n- Participate in code/design reviews",
            Benefits = "Health insurance, flexible hours, annual bonus, remote-friendly culture",
            RequiredExperienceYears = 2, EducationLevel = edu,
            ApplicationDeadline = now.AddDays(daysUntilDeadline),
            NumberOfPositions = positions,
            RequireAssessment = false, EnableAutomaticFiltering = false,
            RequireCoverLetter = false, EnableBehavioralMonitoring = false,
            Status = status, CreatedAt = now,
            Skills = requiredSkills.Select(s => new CampaignSkill { Id = Guid.NewGuid(), SkillName = s, IsRequired = true, CreatedAt = now })
                         .Concat(preferredSkills.Select(s => new CampaignSkill { Id = Guid.NewGuid(), SkillName = s, IsRequired = false, CreatedAt = now }))
                         .ToList(),
        };
        return campaign;
    }
}
