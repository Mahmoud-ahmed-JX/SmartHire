using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Filtering;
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
        var companyDefs = new[]
        {
            (Name: "TechNova Inc.",        Industry: "Technology",  Size: "51-200 employees",   Desc: "A fast-growing SaaS company building developer tools.",                Website: "https://technova.io"),
            (Name: "FinBridge Group",      Industry: "Finance",     Size: "201-500 employees",  Desc: "Leading fintech firm specializing in payment infrastructure.",          Website: "https://finbridge.com"),
            (Name: "HealthPlus Solutions", Industry: "Healthcare",  Size: "11-50 employees",    Desc: "Digital health startup improving patient outcomes with AI.",             Website: "https://healthplus.io"),
            (Name: "GreenLeaf Consulting", Industry: "Consulting",  Size: "1-10 employees",     Desc: "Boutique sustainability consulting firm.",                              Website: "https://greenleaf.co"),
        };
        var companies = new Company[companyDefs.Length];
        for (int i = 0; i < companyDefs.Length; i++)
        {
            var d = companyDefs[i];
            var existing = await db.Companies.FirstOrDefaultAsync(c => c.Name == d.Name);
            if (existing != null) { companies[i] = existing; continue; }
            companies[i] = new Company { Id = Guid.NewGuid(), Name = d.Name, Industry = d.Industry, CompanySize = d.Size, Description = d.Desc, Website = d.Website, CreatedAt = now };
            await db.Companies.AddAsync(companies[i]);
        }
        if (db.ChangeTracker.HasChanges()) await db.SaveChangesAsync();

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
        var existingHRUserIds = await db.HRProfiles.Select(h => h.UserId).ToHashSetAsync();
        var newHRProfiles = hrProfiles.Where(h => !existingHRUserIds.Contains(h.UserId)).ToList();
        if (newHRProfiles.Any()) { await db.HRProfiles.AddRangeAsync(newHRProfiles); await db.SaveChangesAsync(); }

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
        var existingCandUserIds = await db.CandidateProfiles.Select(c => c.UserId).ToHashSetAsync();
        var newCandProfiles = candidateProfiles.Where(c => !existingCandUserIds.Contains(c.UserId)).ToList();
        if (newCandProfiles.Any()) { await db.CandidateProfiles.AddRangeAsync(newCandProfiles); await db.SaveChangesAsync(); }

        // If some candidates were already in the DB and skipped, reload profiles in the correct order
        if (candidateProfiles.Count < candidateData.Length)
        {
            var ordered = new List<CandidateProfile>();
            foreach (var (_, email, _, _, _) in candidateData)
            {
                var u = await um.FindByEmailAsync(email);
                if (u == null) continue;
                var cp = await db.CandidateProfiles.FirstOrDefaultAsync(p => p.UserId == u.Id);
                if (cp != null) ordered.Add(cp);
            }
            candidateProfiles = ordered;
        }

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
        var assessmentNameMap = await db.Assessments
            .Where(a => assessments.Select(x => x.Name).Contains(a.Name))
            .ToDictionaryAsync(a => a.Name);
        for (int i = 0; i < assessments.Count; i++)
            if (assessmentNameMap.TryGetValue(assessments[i].Name, out var ex))
                assessments[i] = ex;  // use existing DB record (has real ID)
        var newAssessments = assessments.Where(a => !assessmentNameMap.ContainsKey(a.Name)).ToList();
        if (newAssessments.Any()) { await db.Assessments.AddRangeAsync(newAssessments); await db.SaveChangesAsync(); }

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
        var existingCampaignTitles = await db.HiringCampaigns.Select(c => c.Title).ToHashSetAsync();
        var newCampaigns = campaigns.Where(c => !existingCampaignTitles.Contains(c.Title)).ToList();
        if (newCampaigns.Any()) { await db.HiringCampaigns.AddRangeAsync(newCampaigns); await db.SaveChangesAsync(); }
        // Re-load all seeded campaigns so we have correct IDs
        var allTitles = campaigns.Select(c => c.Title).ToList();
        campaigns = await db.HiringCampaigns.Where(c => allTitles.Contains(c.Title)).OrderBy(c => c.CreatedAt).ToListAsync();

        // Link assessments to campaigns
        var existingLinks = await db.CampaignAssessments
            .Select(l => new { l.CampaignId, l.AssessmentId }).ToListAsync();
        var linkDefs = new List<CampaignAssessment>
        {
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[0].Id, AssessmentId = assessments[0].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now },
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[1].Id, AssessmentId = assessments[1].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now },
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[4].Id, AssessmentId = assessments[2].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 1, IsActive = true, CreatedAt = now },
            new() { Id = Guid.NewGuid(), CampaignId = campaigns[7].Id, AssessmentId = assessments[3].Id, StartDateTime = now, EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now },
        };
        var newLinks = linkDefs.Where(l => !existingLinks.Any(e => e.CampaignId == l.CampaignId && e.AssessmentId == l.AssessmentId)).ToList();
        if (newLinks.Any()) { await db.CampaignAssessments.AddRangeAsync(newLinks); await db.SaveChangesAsync(); }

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
            var existingAppPairs = await db.JobApplications
                .Select(a => new { a.CampaignId, a.CandidateProfileId }).ToListAsync();
            var newApps = applications.Where(a => !existingAppPairs.Any(e => e.CampaignId == a.CampaignId && e.CandidateProfileId == a.CandidateProfileId)).ToList();
            if (newApps.Any()) { await db.JobApplications.AddRangeAsync(newApps); await db.SaveChangesAsync(); }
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

    // ── Exam data: attempts, answers, results, behavioral flags, rankings ─────
    public static async Task SeedExamDataAsync(SmartHireDbContext db)
    {
        if (await db.AssessmentAttempts.AnyAsync())
        {
            Console.WriteLine("[DataSeeder] Exam data already seeded — skipping.");
            return;
        }
        Console.WriteLine("[DataSeeder] Seeding exam data...");

        var now = DateTime.UtcNow;
        var rng = new Random(42);

        // Load campaigns that have assessment links with full question data
        var links = await db.CampaignAssessments
            .Include(ca => ca.Assessment)
                .ThenInclude(a => a.Sections)
                    .ThenInclude(s => s.AssessmentQuestions)
                        .ThenInclude(aq => aq.Question)
                            .ThenInclude(q => q.Options)
            .ToListAsync();

        if (!links.Any()) { Console.WriteLine("[DataSeeder] No campaign-assessment links found — skipping exam data."); return; }

        var linkedCampaignIds = links.Select(l => l.CampaignId).ToHashSet();

        var applications = await db.JobApplications
            .Where(a => linkedCampaignIds.Contains(a.CampaignId))
            .ToListAsync();

        if (!applications.Any()) { Console.WriteLine("[DataSeeder] No applications found for assessed campaigns — skipping exam data."); return; }

        // Score profiles: (percentage, passed, integrity, tabSwitches, focusLoss)
        var profiles = new[]
        {
            (pct: 93, pass: true,  integ: IntegrityStatus.Clean,        tabs: 0,  focus: 1),
            (pct: 87, pass: true,  integ: IntegrityStatus.Clean,        tabs: 1,  focus: 2),
            (pct: 76, pass: true,  integ: IntegrityStatus.Warning,      tabs: 3,  focus: 5),
            (pct: 71, pass: true,  integ: IntegrityStatus.Clean,        tabs: 0,  focus: 1),
            (pct: 68, pass: true,  integ: IntegrityStatus.Warning,      tabs: 2,  focus: 4),
            (pct: 44, pass: false, integ: IntegrityStatus.Warning,      tabs: 5,  focus: 7),
            (pct: 31, pass: false, integ: IntegrityStatus.Flagged,      tabs: 9,  focus: 11),
            (pct: 22, pass: false, integ: IntegrityStatus.Flagged,      tabs: 14, focus: 16),
            (pct: 0,  pass: false, integ: IntegrityStatus.Clean,        tabs: 0,  focus: 0),  // in-progress
        };

        var attempts       = new List<AssessmentAttempt>();
        var answers        = new List<AssessmentAnswer>();
        var results        = new List<AssessmentResult>();
        var behaviorEvents = new List<AssessmentBehaviorEvent>();
        var flags          = new List<BehavioralFlag>();
        var rankings       = new List<CandidateRankingResult>();
        var readiness      = new List<CandidateReadinessScore>();

        int pi = 0;

        foreach (var app in applications)
        {
            var link       = links.FirstOrDefault(l => l.CampaignId == app.CampaignId);
            if (link == null) continue;

            var assessment = link.Assessment;
            var questions  = assessment.Sections
                .SelectMany(s => s.AssessmentQuestions)
                .OrderBy(aq => aq.OrderIndex)
                .ToList();
            if (!questions.Any()) continue;

            var p         = profiles[pi % profiles.Length]; pi++;
            bool inProg   = p.pct == 0;
            var startedAt = now.AddDays(-rng.Next(2, 35));
            var attemptId = Guid.NewGuid();
            int maxScore  = questions.Sum(q => q.Question.ScorePoints);
            int earnedScore = inProg ? 0 : (int)Math.Round(maxScore * p.pct / 100.0);

            var attempt = new AssessmentAttempt
            {
                Id = attemptId,
                AssessmentId = assessment.Id,
                CampaignId = app.CampaignId,
                JobApplicationId = app.Id,
                CandidateProfileId = app.CandidateProfileId,
                Mode = AttemptMode.Real,
                Status = inProg ? AttemptStatus.InProgress : AttemptStatus.Submitted,
                StartedAt = startedAt,
                SubmittedAt = inProg ? null : startedAt.AddMinutes(assessment.DurationMinutes * 0.75),
                ExpiresAt = startedAt.AddMinutes(assessment.DurationMinutes),
                TotalScore = earnedScore,
                TechnicalScore = inProg ? 0 : (int)Math.Round(earnedScore * 0.6m),
                SoftSkillsScore = inProg ? 0 : (int)Math.Round(earnedScore * 0.4m),
                Percentage = p.pct,
                PassedThreshold = p.pass,
                IntegrityStatus = inProg ? IntegrityStatus.Clean : p.integ,
                TabSwitchCount = inProg ? 0 : p.tabs,
                FocusLossCount = inProg ? 0 : p.focus,
                CreatedAt = startedAt,
            };
            attempts.Add(attempt);

            if (!inProg)
            {
                // Answers
                int correctCount = (int)Math.Round(questions.Count * p.pct / 100.0);
                for (int i = 0; i < questions.Count; i++)
                {
                    var aq        = questions[i];
                    bool correct  = i < correctCount;
                    var chosenOpt = correct
                        ? aq.Question.Options.FirstOrDefault(o => o.IsCorrect)
                        : aq.Question.Options.FirstOrDefault(o => !o.IsCorrect)
                          ?? aq.Question.Options.FirstOrDefault();
                    if (chosenOpt == null) continue;

                    answers.Add(new AssessmentAnswer
                    {
                        Id = Guid.NewGuid(),
                        AttemptId = attemptId,
                        QuestionId = aq.QuestionId,
                        SelectedOptionId = chosenOpt.Id,
                        IsCorrect = correct,
                        ScoreAwarded = correct ? aq.Question.ScorePoints : 0,
                        TimeSpentSeconds = rng.Next(20, 150),
                        AnsweredAt = startedAt.AddMinutes(i * 2.5),
                        CreatedAt = startedAt,
                    });
                }

                // Result
                var rec = p.pct >= 85 ? RecommendationStatus.StrongFit
                        : p.pct >= 70 ? RecommendationStatus.GoodFit
                        : p.pct >= 50 ? RecommendationStatus.ReviewNeeded
                        : RecommendationStatus.NotRecommended;

                results.Add(new AssessmentResult
                {
                    Id = Guid.NewGuid(),
                    AttemptId = attemptId,
                    OverallScore = p.pct,
                    TechnicalScore = Math.Clamp(p.pct + rng.Next(-8, 12), 0, 100),
                    SoftSkillsScore = Math.Clamp(p.pct + rng.Next(-5, 15), 0, 100),
                    PassedThreshold = p.pass,
                    RecommendationStatus = rec,
                    CreatedAt = startedAt.AddMinutes(assessment.DurationMinutes * 0.8),
                });

                // Behavioral events
                for (int t = 0; t < Math.Min(p.tabs, 6); t++)
                    behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.TabSwitch, OccurredAt = startedAt.AddMinutes(rng.Next(3, 55)), Severity = SeverityLevel.Medium, CreatedAt = startedAt });

                for (int f = 0; f < Math.Min(p.focus, 4); f++)
                    behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.FocusLoss, OccurredAt = startedAt.AddMinutes(rng.Next(3, 55)), Severity = SeverityLevel.Low, CreatedAt = startedAt });

                if (p.integ == IntegrityStatus.Flagged)
                    behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.SuspiciousActivity, OccurredAt = startedAt.AddMinutes(rng.Next(10, 40)), Severity = SeverityLevel.High, CreatedAt = startedAt });

                // Behavioral flags
                if (p.integ is IntegrityStatus.Warning or IntegrityStatus.Flagged)
                    flags.Add(new BehavioralFlag
                    {
                        Id = Guid.NewGuid(),
                        AttemptId = attemptId,
                        CandidateProfileId = app.CandidateProfileId,
                        CampaignId = app.CampaignId,
                        FlagType = p.integ == IntegrityStatus.Flagged ? "MultipleSuspiciousActivities" : "FrequentTabSwitching",
                        Severity = p.integ == IntegrityStatus.Flagged ? SeverityLevel.High : SeverityLevel.Medium,
                        Description = p.integ == IntegrityStatus.Flagged
                            ? $"Candidate had {p.tabs} tab switches and {p.focus} focus-loss events — possible external assistance."
                            : $"Frequent tab switching detected ({p.tabs} times) during the assessment window.",
                        IsResolved = p.pass,
                        CreatedAt = startedAt,
                    });

                // Ranking result
                decimal risk = Math.Min(p.tabs * 4 + p.focus * 2, 50);
                decimal skillMatch = rng.Next(60, 96);
                decimal final = p.pct * 0.55m + skillMatch * 0.25m + (100 - risk) * 0.20m;
                rankings.Add(new CandidateRankingResult
                {
                    Id = Guid.NewGuid(),
                    CampaignId = app.CampaignId,
                    JobApplicationId = app.Id,
                    CandidateProfileId = app.CandidateProfileId,
                    OverallScore = p.pct,
                    TechnicalScore = Math.Clamp(p.pct + rng.Next(-8, 12), 0, 100),
                    SoftSkillsScore = Math.Clamp(p.pct + rng.Next(-5, 15), 0, 100),
                    SkillMatchScore = skillMatch,
                    BehavioralRiskScore = risk,
                    FinalScore = Math.Round(final, 1),
                    FinalRank = pi,
                    IntegrityStatus = p.integ,
                    RecommendationStatus = rec,
                    GeneratedAt = startedAt.AddHours(1),
                    CreatedAt = startedAt.AddHours(1),
                });
            }
        }

        // Candidate readiness scores for all candidates who took exams
        var candidateIds = attempts.Select(a => a.CandidateProfileId).Distinct().ToList();
        foreach (var cid in candidateIds)
        {
            var candidateAttempts = attempts.Where(a => a.CandidateProfileId == cid && a.Status == AttemptStatus.Submitted).ToList();
            if (!candidateAttempts.Any()) continue;
            decimal avgPct = (decimal)candidateAttempts.Average(a => (double)a.Percentage);
            readiness.Add(new CandidateReadinessScore
            {
                Id = Guid.NewGuid(),
                CandidateProfileId = cid,
                TargetRole = "Software Engineer",
                OverallReadinessPercentage = Math.Round(avgPct, 1),
                TechnicalReadiness = Math.Clamp(Math.Round(avgPct + rng.Next(-10, 10), 1), 0, 100),
                SoftSkillsReadiness = Math.Clamp(Math.Round(avgPct + rng.Next(-5, 15), 1), 0, 100),
                ConsistencyScore = Math.Clamp(Math.Round(avgPct - rng.Next(0, 15), 1), 0, 100),
                CompletionScore = Math.Clamp(Math.Round(avgPct + rng.Next(0, 10), 1), 0, 100),
                LastCalculatedAt = now,
                CreatedAt = now,
            });
        }

        if (attempts.Any())       { await db.AssessmentAttempts.AddRangeAsync(attempts);             await db.SaveChangesAsync(); }
        if (answers.Any())        { await db.AssessmentAnswers.AddRangeAsync(answers);               await db.SaveChangesAsync(); }
        if (results.Any())        { await db.AssessmentResults.AddRangeAsync(results);               await db.SaveChangesAsync(); }
        if (behaviorEvents.Any()) { await db.BehaviorEvents.AddRangeAsync(behaviorEvents);           await db.SaveChangesAsync(); }
        if (flags.Any())          { await db.BehavioralFlags.AddRangeAsync(flags);                   await db.SaveChangesAsync(); }
        if (rankings.Any())
        {
            var existingRankingAppIds = await db.CandidateRankingResults
                .Select(r => r.JobApplicationId)
                .ToHashSetAsync();
            var newRankings = rankings.Where(r => !existingRankingAppIds.Contains(r.JobApplicationId)).ToList();
            if (newRankings.Any()) { await db.CandidateRankingResults.AddRangeAsync(newRankings); await db.SaveChangesAsync(); }
        }
        if (readiness.Any())
        {
            var existingReadinessCandIds = await db.CandidateReadinessScores
                .Select(r => r.CandidateProfileId)
                .ToHashSetAsync();
            var newReadiness = readiness.Where(r => !existingReadinessCandIds.Contains(r.CandidateProfileId)).ToList();
            if (newReadiness.Any()) { await db.CandidateReadinessScores.AddRangeAsync(newReadiness); await db.SaveChangesAsync(); }
        }

        Console.WriteLine($"[DataSeeder] Exam data done — {attempts.Count} attempts, {results.Count} results, {flags.Count} behavioral flags, {rankings.Count} rankings.");
    }
}
