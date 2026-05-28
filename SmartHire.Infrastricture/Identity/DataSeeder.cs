using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SmartHire.Domain.Entities.Assessments;
using SmartHire.Domain.Entities.Behavioral;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Filtering;
using SmartHire.Domain.Entities.Hiring;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Domain.Entities.Notifications;
using SmartHire.Domain.Enums;
using SmartHire.Infrastructure.Presistence;

namespace SmartHire.Infrastructure.Identity;

/// <summary>
/// Seeds a LARGE realistic dataset: a few companies, a big pool of candidates
/// with variety, campaigns covering every application state, full exam data
/// (attempts, section results, behavioral flags, rankings), platform practice
/// assessments + practice attempts, progress history, readiness scores,
/// skill gaps (which drive recommendations) and notifications.
/// Idempotent — run on a fresh database for the full dataset.
/// </summary>
public static class DataSeeder
{
    private const string DefaultPassword = "Test@1234!";
    private static readonly Guid PlatformCompanyId = Guid.Parse("00000000-0000-0000-0000-000000000001");

    // ── Generation pools ───────────────────────────────────────────────────
    private static readonly string[] FirstNames =
    {
        "Alex","Maria","Omar","Priya","Jake","Sofia","Khalid","Chen","Emma","Liam","Noah","Olivia","Ava","Yusuf","Fatima",
        "Hassan","Layla","Daniel","Sara","Mohamed","Nour","Aya","Karim","Lina","Tariq","Mariam","Ahmed","Hana","Bilal","Zeina",
        "Lucas","Mia","Ethan","Isabella","James","Amir","Salma","Rami","Dina","Adam","Reem","Youssef","Jana","Tarek","Maya",
        "Hamza","Leila","Ziad","Farida","Mostafa","Habiba","Seif","Malak","Karim","Nada","Omar","Yara","Marwan","Rana",
        "Ali","Huda","Sami","Dalia","Tamer","Asmaa","Wael","Ghada","Fadi","Rania"
    };

    private static readonly string[] LastNames =
    {
        "Johnson","Gonzalez","Hassan","Sharma","Williams","Andersen","Al-Rashid","Wei","Brown","Smith","Khan","Ahmed","Ali",
        "Mahmoud","Ibrahim","Said","Mansour","Farouk","Hamed","Nasser","Tawfik","Salem","Aziz","Kamal","Rashad","Sabry",
        "Garcia","Martinez","Lopez","Chen","Patel","Nguyen","Kim","Park","Lee","Okafor","Adebayo","Mensah","Diallo","Toure"
    };

    private static readonly string[] Locations =
    {
        "Cairo, Egypt","Alexandria, Egypt","Giza, Egypt","Riyadh, Saudi Arabia","Jeddah, Saudi Arabia","Dubai, UAE",
        "Abu Dhabi, UAE","Remote","Amman, Jordan","Beirut, Lebanon","Casablanca, Morocco","Tunis, Tunisia",
        "London, UK","Berlin, Germany","Remote","Doha, Qatar","Kuwait City, Kuwait","Remote","Istanbul, Turkey"
    };

    // Skill domains — each candidate is assigned one domain so data is coherent
    private static readonly (string Domain, string[] Skills)[] SkillDomains =
    {
        ("Frontend",   new[] { "React", "TypeScript", "CSS", "Next.js", "Redux", "Testing" }),
        ("Backend",    new[] { "C#", ".NET", "SQL", "Docker", "REST APIs", "Microservices" }),
        ("Data",       new[] { "Python", "SQL", "Machine Learning", "TensorFlow", "Pandas", "Statistics" }),
        ("DevOps",     new[] { "Kubernetes", "Terraform", "AWS", "Docker", "CI/CD", "Linux" }),
        ("Mobile",     new[] { "Swift", "SwiftUI", "Kotlin", "React Native", "iOS", "Android" }),
        ("FullStack",  new[] { "Node.js", "React", "PostgreSQL", "GraphQL", "TypeScript", "System Design" }),
    };

    private static readonly string[] SkillLevels = { "Beginner", "Intermediate", "Advanced" };

    private static readonly (string Degree, string Field)[] Degrees =
    {
        ("B.Sc.", "Computer Science"), ("B.Sc.", "Software Engineering"), ("B.Sc.", "Information Systems"),
        ("M.Sc.", "Computer Science"), ("B.Eng.", "Computer Engineering"), ("B.Sc.", "Data Science"),
    };

    private static readonly string[] Universities =
    {
        "Cairo University","Ain Shams University","King Saud University","American University in Cairo",
        "Alexandria University","German University in Cairo","KAUST","Khalifa University","TU Berlin","Imperial College London"
    };

    private static readonly string[] PastCompanies =
    {
        "Vodafone","Valeo","IBM","Microsoft","Instabug","Swvl","Fawry","Paymob","Careem","Talabat","Amazon","Oracle","SAP"
    };

    public static async Task SeedAsync(SmartHireDbContext db, UserManager<ApplicationUser> um)
    {
        if (await db.HiringCampaigns.AnyAsync())
        {
            Console.WriteLine("[DataSeeder] Data already seeded — skipping.");
            return;
        }
        Console.WriteLine("[DataSeeder] Seeding LARGE demo dataset...");

        var now = DateTime.UtcNow;
        var rng = new Random(2026);

        // ── Companies ─────────────────────────────────────────────────────────
        var companyDefs = new[]
        {
            (Name: "TechNova Inc.",        Industry: "Technology",  Size: "51-200 employees",   Desc: "A fast-growing SaaS company building developer tools.",        Website: "https://technova.io"),
            (Name: "FinBridge Group",      Industry: "Finance",     Size: "201-500 employees",  Desc: "Leading fintech firm specializing in payment infrastructure.",  Website: "https://finbridge.com"),
            (Name: "HealthPlus Solutions", Industry: "Healthcare",  Size: "11-50 employees",    Desc: "Digital health startup improving patient outcomes with AI.",   Website: "https://healthplus.io"),
            (Name: "DataForge Labs",       Industry: "Technology",  Size: "51-200 employees",   Desc: "Data engineering and ML platform for enterprises.",            Website: "https://dataforge.ai"),
        };
        var companies = new Company[companyDefs.Length];
        for (int i = 0; i < companyDefs.Length; i++)
        {
            var d = companyDefs[i];
            companies[i] = new Company { Id = Guid.NewGuid(), Name = d.Name, Industry = d.Industry, CompanySize = d.Size, Description = d.Desc, Website = d.Website, ContactEmail = $"careers@{d.Website.Replace("https://", "")}", Address = "1 Innovation Way", CreatedAt = now };
        }
        await db.Companies.AddRangeAsync(companies);
        await db.SaveChangesAsync();

        // ── HR Users (1 per company) ───────────────────────────────────────────
        var hrData = new[]
        {
            ("Sarah Mitchell", "sarah.hr@technova.io",   0, "Head of Engineering Recruitment"),
            ("James Park",     "james.hr@finbridge.com", 1, "Talent Acquisition Lead"),
            ("Aisha Okafor",   "aisha.hr@healthplus.io", 2, "HR Manager"),
            ("Luca Ferrari",   "luca.hr@dataforge.ai",   3, "HR Director"),
        };
        var hrProfiles = new List<HRProfile>();
        foreach (var (fullName, email, cIdx, jobTitle) in hrData)
        {
            var user = new ApplicationUser { UserName = email, Email = email, FullName = fullName, EmailConfirmed = true, CreatedAt = now };
            if (!(await um.CreateAsync(user, DefaultPassword)).Succeeded) continue;
            await um.AddToRoleAsync(user, "HR");
            hrProfiles.Add(new HRProfile { Id = Guid.NewGuid(), UserId = user.Id, CompanyId = companies[cIdx].Id, FullName = fullName, JobTitle = jobTitle, CreatedAt = now });
        }
        await db.HRProfiles.AddRangeAsync(hrProfiles);
        await db.SaveChangesAsync();

        // ── Candidates (large pool) ─────────────────────────────────────────────
        const int candidateCount = 70;
        var candidates = new List<CandidateProfile>();
        var usedEmails = new HashSet<string>();
        for (int i = 0; i < candidateCount; i++)
        {
            var first = FirstNames[rng.Next(FirstNames.Length)];
            var last = LastNames[rng.Next(LastNames.Length)];
            var email = $"{first.ToLower()}.{last.ToLower().Replace("'", "").Replace("-", "")}{i}@example.com";
            if (!usedEmails.Add(email)) continue;

            var domain = SkillDomains[rng.Next(SkillDomains.Length)];
            var level = SkillLevels[rng.Next(SkillLevels.Length)];
            var location = Locations[rng.Next(Locations.Length)];
            var skillCount = rng.Next(3, domain.Skills.Length + 1);
            var skills = domain.Skills.OrderBy(_ => rng.Next()).Take(skillCount).ToArray();

            var user = new ApplicationUser { UserName = email, Email = email, FullName = $"{first} {last}", EmailConfirmed = true, CreatedAt = now };
            if (!(await um.CreateAsync(user, DefaultPassword)).Succeeded) continue;
            await um.AddToRoleAsync(user, "Candidate");

            var expYears = level == "Advanced" ? rng.Next(5, 10) : level == "Intermediate" ? rng.Next(2, 5) : rng.Next(0, 2);
            var cp = new CandidateProfile
            {
                Id = Guid.NewGuid(), UserId = user.Id,
                FirstName = first, LastName = last,
                Phone = $"+20 1{rng.Next(0, 3)}{rng.Next(10000000, 99999999)}",
                Location = location, SkillLevel = level,
                ProfessionalSummary = $"{level} {domain.Domain} developer with {expYears} year(s) of experience in {string.Join(", ", skills.Take(3))}.",
                GitHubUrl = $"https://github.com/{first.ToLower()}{last.ToLower()}",
                CreatedAt = now,
                Skills = skills.Select(s => new CandidateSkill { Id = Guid.NewGuid(), SkillName = s, Level = level, CreatedAt = now }).ToList(),
            };

            // 1-2 experiences
            int expEntries = expYears >= 5 ? 2 : 1;
            for (int e = 0; e < expEntries; e++)
            {
                var startYearsAgo = expYears - e * 3;
                cp.Experience.Add(new CandidateExperience
                {
                    Id = Guid.NewGuid(), CandidateProfileId = cp.Id,
                    Company = PastCompanies[rng.Next(PastCompanies.Length)],
                    Position = $"{(e == 0 ? "Senior " : "")}{domain.Domain} Developer",
                    StartDate = now.AddYears(-startYearsAgo),
                    EndDate = e == 0 ? null : now.AddYears(-(startYearsAgo - 2)),
                    Description = $"Worked on {domain.Domain.ToLower()} systems using {string.Join(", ", skills.Take(2))}.",
                    CreatedAt = now,
                });
            }

            // education
            var deg = Degrees[rng.Next(Degrees.Length)];
            cp.Education.Add(new CandidateEducation
            {
                Id = Guid.NewGuid(), CandidateProfileId = cp.Id,
                Institution = Universities[rng.Next(Universities.Length)],
                Degree = deg.Degree, FieldOfStudy = deg.Field,
                StartDate = now.AddYears(-(expYears + 4)), EndDate = now.AddYears(-expYears),
                CreatedAt = now,
            });

            candidates.Add(cp);
        }
        await db.CandidateProfiles.AddRangeAsync(candidates);
        await db.SaveChangesAsync();

        // ── Company assessments ─────────────────────────────────────────────────
        var techHr = hrProfiles[0]; var finHr = hrProfiles[1]; var hlHr = hrProfiles[2]; var dfHr = hrProfiles[3];
        var assessments = new List<Assessment>
        {
            BuildAssessment("Frontend Developer Assessment", "Tests React, TypeScript and modern CSS.", companies[0].Id, techHr.Id, 60, AssessmentDifficulty.Medium, now, false),
            BuildAssessment("Backend & Systems Assessment", "API design, databases and distributed systems.", companies[0].Id, techHr.Id, 75, AssessmentDifficulty.Hard, now, false),
            BuildAssessment("Fintech Engineering Assessment", "Payment systems, security and APIs.", companies[1].Id, finHr.Id, 60, AssessmentDifficulty.Medium, now, false),
            BuildAssessment("Risk & Compliance Knowledge", "Financial instruments and regulations.", companies[1].Id, finHr.Id, 45, AssessmentDifficulty.Medium, now, false),
            BuildAssessment("Healthcare Data Assessment", "Health data standards and SQL.", companies[2].Id, hlHr.Id, 50, AssessmentDifficulty.Medium, now, false),
            BuildAssessment("Data Engineering Assessment", "Python, SQL and pipelines.", companies[3].Id, dfHr.Id, 70, AssessmentDifficulty.Hard, now, false),
        };
        await db.Assessments.AddRangeAsync(assessments);
        await db.SaveChangesAsync();

        // ── Platform practice assessments ───────────────────────────────────────
        // Created under the platform company by the admin's HRProfile.
        var platformHr = await db.HRProfiles.FirstOrDefaultAsync(h => h.CompanyId == PlatformCompanyId);
        if (platformHr != null)
        {
            var practice = new List<Assessment>
            {
                BuildPracticeAssessment("JavaScript & React Practice", "Sharpen your React fundamentals.", platformHr.Id, 45, AssessmentDifficulty.Medium, now, "JavaScript & React"),
                BuildPracticeAssessment("Algorithms & Data Structures Practice", "Classic DS&A problems.", platformHr.Id, 60, AssessmentDifficulty.Hard, now, "Algorithms & Data Structures"),
                BuildPracticeAssessment("SQL & Databases Practice", "Query design and modeling.", platformHr.Id, 40, AssessmentDifficulty.Medium, now, "SQL & Databases"),
                BuildPracticeAssessment("System Design Practice", "Scalable architecture basics.", platformHr.Id, 50, AssessmentDifficulty.Hard, now, "System Design"),
                BuildPracticeAssessment("Communication & Soft Skills Practice", "Scenario-based soft skills.", platformHr.Id, 30, AssessmentDifficulty.Easy, now, "Communication"),
            };
            await db.Assessments.AddRangeAsync(practice);
            await db.SaveChangesAsync();
        }

        // ── Campaigns (all published, each linked to an assessment) ─────────────
        var campaignDefs = new (string Title, string Dept, EmploymentType Emp, WorkMode Mode, string Loc, int CIdx, int HrIdx, decimal Min, decimal Max, int Pos, string[] Req, string[] Pref, int AssessIdx)[]
        {
            ("Senior Frontend Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",0,0,120_000,160_000,3,new[]{"React","TypeScript","GraphQL"},new[]{"Next.js","CSS"},0),
            ("Backend Engineer – Platform","Engineering",EmploymentType.FullTime,WorkMode.Hybrid,"Cairo, Egypt",0,0,100_000,140_000,3,new[]{"C#",".NET","Docker"},new[]{"Kubernetes"},1),
            ("Junior React Developer","Engineering",EmploymentType.FullTime,WorkMode.Onsite,"Cairo, Egypt",0,0,40_000,65_000,5,new[]{"React","JavaScript","CSS"},new[]{"TypeScript"},0),
            ("DevOps Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",0,0,110_000,150_000,2,new[]{"Kubernetes","AWS","Terraform"},new[]{"CI/CD"},1),
            ("Full-Stack Fintech Engineer","Engineering",EmploymentType.FullTime,WorkMode.Hybrid,"Riyadh, Saudi Arabia",1,1,95_000,130_000,3,new[]{"Node.js","PostgreSQL","REST APIs"},new[]{"Redis"},2),
            ("Risk & Compliance Analyst","Operations",EmploymentType.FullTime,WorkMode.Onsite,"Dubai, UAE",1,1,70_000,95_000,2,new[]{"Financial Analysis","SQL"},new[]{"Python"},3),
            ("Mobile Engineer – iOS","Engineering",EmploymentType.Contract,WorkMode.Remote,"Remote",1,1,80_000,110_000,2,new[]{"Swift","SwiftUI","iOS"},new[]{"Kotlin"},2),
            ("Healthcare Data Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",2,2,85_000,115_000,2,new[]{"Python","SQL","Machine Learning"},new[]{"Pandas"},4),
            ("Clinical Data Analyst","Analytics",EmploymentType.FullTime,WorkMode.Hybrid,"Alexandria, Egypt",2,2,55_000,80_000,2,new[]{"SQL","Statistics","Python"},new[]{"Pandas"},4),
            ("Senior Data Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",3,3,120_000,155_000,3,new[]{"Python","SQL","System Design"},new[]{"TensorFlow"},5),
            ("ML Engineer","Engineering",EmploymentType.FullTime,WorkMode.Hybrid,"Giza, Egypt",3,3,110_000,150_000,2,new[]{"Machine Learning","Python","TensorFlow"},new[]{"Statistics"},5),
            ("Platform Reliability Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",3,3,100_000,140_000,2,new[]{"Kubernetes","Linux","Docker"},new[]{"AWS"},5),
        };
        var campaigns = new List<HiringCampaign>();
        foreach (var c in campaignDefs)
        {
            campaigns.Add(BuildCampaign(c.Title, c.Dept, c.Emp, c.Mode, c.Loc, companies[c.CIdx].Id, hrProfiles[c.HrIdx].Id,
                c.Min, c.Max, c.Pos, "Bachelor", $"Join our team as a {c.Title}.", c.Req, c.Pref, rng.Next(20, 70), CampaignStatus.Published, now));
        }
        await db.HiringCampaigns.AddRangeAsync(campaigns);
        await db.SaveChangesAsync();

        // Link each campaign to its assessment
        var links = new List<CampaignAssessment>();
        for (int i = 0; i < campaignDefs.Length; i++)
        {
            links.Add(new CampaignAssessment
            {
                Id = Guid.NewGuid(), CampaignId = campaigns[i].Id, AssessmentId = assessments[campaignDefs[i].AssessIdx].Id,
                StartDateTime = now.AddDays(-30), EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now,
            });
        }
        await db.CampaignAssessments.AddRangeAsync(links);
        await db.SaveChangesAsync();

        // ── Applications — every candidate applies to 1-3 campaigns, all statuses ──
        var statusCycle = new[]
        {
            ApplicationStatus.Submitted, ApplicationStatus.Submitted, ApplicationStatus.AssessmentPending,
            ApplicationStatus.AssessmentCompleted, ApplicationStatus.Qualified, ApplicationStatus.Qualified,
            ApplicationStatus.Shortlisted, ApplicationStatus.Shortlisted, ApplicationStatus.Rejected,
            ApplicationStatus.Rejected, ApplicationStatus.Hired, ApplicationStatus.Withdrawn,
        };
        var applications = new List<JobApplication>();
        var statusHistory = new List<ApplicationStatusHistory>();
        int statusIdx = 0;
        foreach (var cand in candidates)
        {
            int appsForCand = rng.Next(1, 4);
            var chosen = Enumerable.Range(0, campaigns.Count).OrderBy(_ => rng.Next()).Take(appsForCand);
            foreach (var ci in chosen)
            {
                var status = statusCycle[statusIdx++ % statusCycle.Length];
                var submittedAt = now.AddDays(-rng.Next(2, 60));
                var app = new JobApplication
                {
                    Id = Guid.NewGuid(), CampaignId = campaigns[ci].Id, CandidateProfileId = cand.Id,
                    Status = status, SubmittedAt = submittedAt, CreatedAt = submittedAt,
                };
                applications.Add(app);

                // status history: submitted → ... → current
                statusHistory.Add(new ApplicationStatusHistory { Id = Guid.NewGuid(), JobApplicationId = app.Id, FromStatus = ApplicationStatus.Submitted, ToStatus = ApplicationStatus.Submitted, ChangedAt = submittedAt, CreatedAt = submittedAt });
                if (status != ApplicationStatus.Submitted)
                {
                    var midAt = submittedAt.AddDays(2);
                    statusHistory.Add(new ApplicationStatusHistory { Id = Guid.NewGuid(), JobApplicationId = app.Id, FromStatus = ApplicationStatus.Submitted, ToStatus = status, ChangedAt = midAt, CreatedAt = midAt });
                }
            }
        }
        await db.JobApplications.AddRangeAsync(applications);
        await db.ApplicationStatusHistory.AddRangeAsync(statusHistory);
        await db.SaveChangesAsync();

        Console.WriteLine($"[DataSeeder] Done — {companies.Length} companies, {hrProfiles.Count} HR, {candidates.Count} candidates, {campaigns.Count} campaigns, {applications.Count} applications.");
    }

    // ── Exam + insights data ──────────────────────────────────────────────────
    public static async Task SeedExamDataAsync(SmartHireDbContext db)
    {
        if (await db.AssessmentAttempts.AnyAsync())
        {
            Console.WriteLine("[DataSeeder] Exam data already seeded — skipping.");
            return;
        }
        Console.WriteLine("[DataSeeder] Seeding exam + insights data...");

        var now = DateTime.UtcNow;
        var rng = new Random(99);

        var links = await db.CampaignAssessments
            .Include(ca => ca.Assessment).ThenInclude(a => a.Sections).ThenInclude(s => s.AssessmentQuestions).ThenInclude(aq => aq.Question).ThenInclude(q => q.Options)
            .ToListAsync();
        var linkedCampaignIds = links.Select(l => l.CampaignId).ToHashSet();

        var applications = await db.JobApplications
            .Where(a => linkedCampaignIds.Contains(a.CampaignId))
            .ToListAsync();

        var attempts = new List<AssessmentAttempt>();
        var answers = new List<AssessmentAnswer>();
        var results = new List<AssessmentResult>();
        var sectionResults = new List<AssessmentSectionResult>();
        var behaviorEvents = new List<AssessmentBehaviorEvent>();
        var flags = new List<BehavioralFlag>();
        var rankings = new List<CandidateRankingResult>();
        var progress = new List<CandidateProgressSnapshot>();

        // Statuses that imply a completed assessment + their score band
        (int lo, int hi)? Band(ApplicationStatus s) => s switch
        {
            ApplicationStatus.Hired => (88, 98),
            ApplicationStatus.Shortlisted => (78, 92),
            ApplicationStatus.Qualified => (70, 88),
            ApplicationStatus.AssessmentCompleted => (52, 84),
            ApplicationStatus.Rejected => (18, 52),
            _ => null,
        };

        int rankCounter = 0;
        foreach (var app in applications)
        {
            var link = links.First(l => l.CampaignId == app.CampaignId);
            var assessment = link.Assessment;
            var sections = assessment.Sections.OrderBy(s => s.OrderIndex).ToList();
            var questions = sections.SelectMany(s => s.AssessmentQuestions).OrderBy(aq => aq.OrderIndex).ToList();
            if (!questions.Any()) continue;

            bool inProgress = app.Status == ApplicationStatus.AssessmentPending && rng.Next(2) == 0;
            var band = Band(app.Status);
            if (band == null && !inProgress) continue; // Submitted / Withdrawn / pending(no attempt) → skip

            int pct = inProgress ? 0 : rng.Next(band!.Value.lo, band.Value.hi + 1);
            var startedAt = app.SubmittedAt.AddDays(rng.Next(1, 4));
            var attemptId = Guid.NewGuid();
            int maxScore = questions.Sum(q => q.Question.ScorePoints);
            int earned = (int)Math.Round(maxScore * pct / 100.0);
            int tabs = pct < 50 ? rng.Next(4, 14) : pct < 75 ? rng.Next(0, 4) : rng.Next(0, 2);
            int focus = pct < 50 ? rng.Next(5, 16) : pct < 75 ? rng.Next(1, 5) : rng.Next(0, 2);
            var integ = (tabs >= 9 || focus >= 11) ? IntegrityStatus.Flagged : (tabs >= 3 || focus >= 4) ? IntegrityStatus.Warning : IntegrityStatus.Clean;
            decimal tech = Math.Clamp(pct + rng.Next(-8, 12), 0, 100);
            decimal soft = Math.Clamp(pct + rng.Next(-6, 14), 0, 100);

            attempts.Add(new AssessmentAttempt
            {
                Id = attemptId, AssessmentId = assessment.Id, CampaignId = app.CampaignId, JobApplicationId = app.Id,
                CandidateProfileId = app.CandidateProfileId, Mode = AttemptMode.Real,
                Status = inProgress ? AttemptStatus.InProgress : AttemptStatus.Submitted,
                StartedAt = startedAt, SubmittedAt = inProgress ? null : startedAt.AddMinutes(assessment.DurationMinutes * 0.7),
                ExpiresAt = startedAt.AddMinutes(assessment.DurationMinutes),
                TotalScore = earned, TechnicalScore = inProgress ? 0 : tech, SoftSkillsScore = inProgress ? 0 : soft,
                Percentage = pct, PassedThreshold = pct >= 65,
                IntegrityStatus = inProgress ? IntegrityStatus.Clean : integ,
                TabSwitchCount = inProgress ? 0 : tabs, FocusLossCount = inProgress ? 0 : focus, CreatedAt = startedAt,
            });

            if (inProgress) continue;

            // answers
            int correctCount = (int)Math.Round(questions.Count * pct / 100.0);
            for (int i = 0; i < questions.Count; i++)
            {
                var aq = questions[i];
                bool correct = i < correctCount;
                var opt = correct ? aq.Question.Options.FirstOrDefault(o => o.IsCorrect) : aq.Question.Options.FirstOrDefault(o => !o.IsCorrect) ?? aq.Question.Options.FirstOrDefault();
                if (opt == null) continue;
                answers.Add(new AssessmentAnswer { Id = Guid.NewGuid(), AttemptId = attemptId, QuestionId = aq.QuestionId, SelectedOptionId = opt.Id, IsCorrect = correct, ScoreAwarded = correct ? aq.Question.ScorePoints : 0, TimeSpentSeconds = rng.Next(20, 150), AnsweredAt = startedAt.AddMinutes(i * 2.0), CreatedAt = startedAt });
            }

            // section results
            foreach (var s in sections)
            {
                int sMax = s.AssessmentQuestions.Sum(aq => aq.Question.ScorePoints);
                if (sMax == 0) continue;
                int sPct = Math.Clamp(pct + rng.Next(-12, 12), 0, 100);
                sectionResults.Add(new AssessmentSectionResult { Id = Guid.NewGuid(), AttemptId = attemptId, AssessmentSectionId = s.Id, Score = (int)Math.Round(sMax * sPct / 100.0), MaxScore = sMax, Percentage = sPct, CreatedAt = startedAt });
            }

            // result
            var rec = pct >= 85 ? RecommendationStatus.StrongFit : pct >= 70 ? RecommendationStatus.GoodFit : pct >= 50 ? RecommendationStatus.ReviewNeeded : RecommendationStatus.NotRecommended;
            results.Add(new AssessmentResult { Id = Guid.NewGuid(), AttemptId = attemptId, OverallScore = pct, TechnicalScore = tech, SoftSkillsScore = soft, PassedThreshold = pct >= 65, RecommendationStatus = rec, CreatedAt = startedAt.AddMinutes(assessment.DurationMinutes * 0.8) });

            // behavior + flags
            for (int t = 0; t < Math.Min(tabs, 6); t++)
                behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.TabSwitch, OccurredAt = startedAt.AddMinutes(rng.Next(3, 50)), Severity = SeverityLevel.Medium, CreatedAt = startedAt });
            for (int f = 0; f < Math.Min(focus, 4); f++)
                behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.FocusLoss, OccurredAt = startedAt.AddMinutes(rng.Next(3, 50)), Severity = SeverityLevel.Low, CreatedAt = startedAt });
            if (integ is IntegrityStatus.Warning or IntegrityStatus.Flagged)
                flags.Add(new BehavioralFlag { Id = Guid.NewGuid(), AttemptId = attemptId, CandidateProfileId = app.CandidateProfileId, CampaignId = app.CampaignId, FlagType = integ == IntegrityStatus.Flagged ? "MultipleSuspiciousActivities" : "FrequentTabSwitching", Severity = integ == IntegrityStatus.Flagged ? SeverityLevel.High : SeverityLevel.Medium, Description = integ == IntegrityStatus.Flagged ? $"{tabs} tab switches and {focus} focus-loss events — possible external assistance." : $"Frequent tab switching detected ({tabs} times).", IsResolved = rng.Next(2) == 0, CreatedAt = startedAt });

            // ranking
            decimal risk = Math.Min(tabs * 4 + focus * 2, 50);
            decimal skillMatch = rng.Next(55, 97);
            rankings.Add(new CandidateRankingResult { Id = Guid.NewGuid(), CampaignId = app.CampaignId, JobApplicationId = app.Id, CandidateProfileId = app.CandidateProfileId, OverallScore = pct, TechnicalScore = tech, SoftSkillsScore = soft, SkillMatchScore = skillMatch, BehavioralRiskScore = risk, FinalScore = Math.Round(pct * 0.55m + skillMatch * 0.25m + (100 - risk) * 0.20m, 1), FinalRank = ++rankCounter, IntegrityStatus = integ, RecommendationStatus = rec, GeneratedAt = startedAt.AddHours(1), CreatedAt = startedAt.AddHours(1) });

            // progress snapshot (real attempt)
            progress.Add(new CandidateProgressSnapshot { Id = Guid.NewGuid(), CandidateProfileId = app.CandidateProfileId, AttemptId = attemptId, OverallScore = pct, TechnicalScore = tech, SoftSkillsScore = soft, RecordedAt = startedAt.AddMinutes(assessment.DurationMinutes), CreatedAt = startedAt });
        }

        // ── Practice attempts (≈ half the candidates) ───────────────────────────
        var practiceAssessments = await db.Assessments
            .Where(a => a.CompanyId == PlatformCompanyId && a.Status == AssessmentStatus.Published)
            .Include(a => a.Sections).ThenInclude(s => s.AssessmentQuestions).ThenInclude(aq => aq.Question).ThenInclude(q => q.Options)
            .ToListAsync();
        var candidateIds = await db.CandidateProfiles.Select(c => c.Id).ToListAsync();

        if (practiceAssessments.Any())
        {
            foreach (var cid in candidateIds.OrderBy(_ => rng.Next()).Take(candidateIds.Count / 2))
            {
                int practiceRuns = rng.Next(1, 4);
                for (int r = 0; r < practiceRuns; r++)
                {
                    var pa = practiceAssessments[rng.Next(practiceAssessments.Count)];
                    var pQs = pa.Sections.SelectMany(s => s.AssessmentQuestions).ToList();
                    if (!pQs.Any()) continue;
                    int pPct = rng.Next(45, 96);
                    var pStart = now.AddDays(-rng.Next(1, 50));
                    var pid = Guid.NewGuid();
                    decimal pTech = Math.Clamp(pPct + rng.Next(-8, 10), 0, 100);
                    decimal pSoft = Math.Clamp(pPct + rng.Next(-6, 12), 0, 100);
                    attempts.Add(new AssessmentAttempt { Id = pid, AssessmentId = pa.Id, CampaignId = null, JobApplicationId = null, CandidateProfileId = cid, Mode = AttemptMode.Practice, Status = AttemptStatus.Submitted, StartedAt = pStart, SubmittedAt = pStart.AddMinutes(pa.DurationMinutes * 0.6), ExpiresAt = pStart.AddMinutes(pa.DurationMinutes), TotalScore = pPct, TechnicalScore = pTech, SoftSkillsScore = pSoft, Percentage = pPct, PassedThreshold = pPct >= 65, IntegrityStatus = IntegrityStatus.Clean, CreatedAt = pStart });
                    // practice result + section results + progress
                    results.Add(new AssessmentResult { Id = Guid.NewGuid(), AttemptId = pid, OverallScore = pPct, TechnicalScore = pTech, SoftSkillsScore = pSoft, PassedThreshold = pPct >= 65, RecommendationStatus = pPct >= 70 ? RecommendationStatus.GoodFit : RecommendationStatus.ReviewNeeded, CreatedAt = pStart.AddMinutes(pa.DurationMinutes * 0.7) });
                    foreach (var s in pa.Sections)
                    {
                        int sMax = s.AssessmentQuestions.Sum(aq => aq.Question.ScorePoints);
                        if (sMax == 0) continue;
                        int sPct = Math.Clamp(pPct + rng.Next(-12, 12), 0, 100);
                        sectionResults.Add(new AssessmentSectionResult { Id = Guid.NewGuid(), AttemptId = pid, AssessmentSectionId = s.Id, Score = (int)Math.Round(sMax * sPct / 100.0), MaxScore = sMax, Percentage = sPct, CreatedAt = pStart });
                    }
                    progress.Add(new CandidateProgressSnapshot { Id = Guid.NewGuid(), CandidateProfileId = cid, AttemptId = pid, OverallScore = pPct, TechnicalScore = pTech, SoftSkillsScore = pSoft, RecordedAt = pStart.AddMinutes(pa.DurationMinutes), CreatedAt = pStart });
                }
            }
        }

        // persist exam + practice rows
        await db.AssessmentAttempts.AddRangeAsync(attempts); await db.SaveChangesAsync();
        await db.AssessmentAnswers.AddRangeAsync(answers); await db.SaveChangesAsync();
        await db.AssessmentResults.AddRangeAsync(results); await db.SaveChangesAsync();
        await db.AssessmentSectionResults.AddRangeAsync(sectionResults); await db.SaveChangesAsync();
        await db.BehaviorEvents.AddRangeAsync(behaviorEvents); await db.SaveChangesAsync();
        await db.BehavioralFlags.AddRangeAsync(flags); await db.SaveChangesAsync();
        await db.CandidateRankingResults.AddRangeAsync(rankings); await db.SaveChangesAsync();
        await db.CandidateProgress.AddRangeAsync(progress); await db.SaveChangesAsync();

        // ── Readiness + skill gaps per candidate with attempts ──────────────────
        var readiness = new List<CandidateReadinessScore>();
        var skillGaps = new List<CandidateSkillGap>();
        var gapPool = new (string Skill, string Tip)[]
        {
            ("React", "Practice component composition and hooks with the React practice set."),
            ("Algorithms", "Work through data-structure problems to close this gap."),
            ("SQL", "Drill JOINs, indexing and query optimization."),
            ("System Design", "Study scalability patterns and trade-offs."),
            ("Communication", "Practice explaining technical decisions clearly."),
            ("TypeScript", "Strengthen typing, generics and narrowing."),
            ("Testing", "Add unit and integration test practice."),
        };

        var byCandidate = attempts.Where(a => a.Status == AttemptStatus.Submitted).GroupBy(a => a.CandidateProfileId);
        foreach (var grp in byCandidate)
        {
            var pcts = grp.Select(a => (double)a.Percentage).ToList();
            decimal avg = (decimal)pcts.Average();
            decimal techAvg = (decimal)grp.Average(a => (double)a.TechnicalScore);
            decimal softAvg = (decimal)grp.Average(a => (double)a.SoftSkillsScore);
            double std = pcts.Count < 2 ? 0 : Math.Sqrt(pcts.Select(p => Math.Pow(p - pcts.Average(), 2)).Average());
            decimal consistency = Math.Max(0, 100 - (decimal)std);

            readiness.Add(new CandidateReadinessScore
            {
                Id = Guid.NewGuid(), CandidateProfileId = grp.Key, TargetRole = "Software Engineer",
                OverallReadinessPercentage = Math.Round(techAvg * 0.45m + softAvg * 0.35m + consistency * 0.10m + 100 * 0.10m, 1),
                TechnicalReadiness = Math.Round(techAvg, 1), SoftSkillsReadiness = Math.Round(softAvg, 1),
                ConsistencyScore = Math.Round(consistency, 1), CompletionScore = Math.Clamp(Math.Round(avg + rng.Next(0, 10), 1), 0m, 100m),
                LastCalculatedAt = now, CreatedAt = now,
            });

            // 3-5 skill gaps; lower avg → more High gaps
            int gapCount = rng.Next(3, 6);
            foreach (var (skill, tip) in gapPool.OrderBy(_ => rng.Next()).Take(gapCount))
            {
                decimal current = Math.Clamp(avg + rng.Next(-20, 10), 10m, 95m);
                decimal target = Math.Min(100m, current + rng.Next(10, 35));
                decimal diff = target - current;
                var level = diff >= 25 ? GapLevel.High : diff >= 12 ? GapLevel.Medium : GapLevel.Low;
                skillGaps.Add(new CandidateSkillGap { Id = Guid.NewGuid(), CandidateProfileId = grp.Key, SkillName = skill, CurrentScore = Math.Round(current, 1), TargetScore = Math.Round(target, 1), GapLevel = level, RecommendationText = tip, CreatedAt = now });
            }
        }
        await db.CandidateReadinessScores.AddRangeAsync(readiness); await db.SaveChangesAsync();
        await db.CandidateSkillGaps.AddRangeAsync(skillGaps); await db.SaveChangesAsync();

        // ── Notifications (a few per candidate + HR) ─────────────────────────────
        var notifications = new List<Notification>();
        var candUserMap = await db.CandidateProfiles.Select(c => new { c.Id, c.UserId }).ToListAsync();
        var submittedByCand = attempts.Where(a => a.Status == AttemptStatus.Submitted && a.JobApplicationId != null)
            .GroupBy(a => a.CandidateProfileId).ToDictionary(g => g.Key, g => g.First());
        foreach (var cm in candUserMap.Take(40))
        {
            notifications.Add(new Notification { Id = Guid.NewGuid(), UserId = cm.UserId, Title = "New Job Matches", Message = "We found new jobs matching your profile.", Type = NotificationType.GeneralAnnouncement, IsRead = rng.Next(2) == 0, CreatedAt = now.AddDays(-rng.Next(1, 10)) });
            if (submittedByCand.TryGetValue(cm.Id, out var at))
                notifications.Add(new Notification { Id = Guid.NewGuid(), UserId = cm.UserId, Title = "Assessment Result Ready", Message = "Your assessment has been scored. View your results.", Type = NotificationType.AssessmentResultReady, RelatedEntityId = at.Id, IsRead = false, CreatedAt = now.AddDays(-rng.Next(1, 5)) });
        }
        var hrUsers = await db.HRProfiles.Where(h => h.CompanyId != PlatformCompanyId).Select(h => h.UserId).ToListAsync();
        foreach (var hu in hrUsers)
            notifications.Add(new Notification { Id = Guid.NewGuid(), UserId = hu, Title = "New Applications", Message = "Several candidates applied to your campaigns this week.", Type = NotificationType.ApplicationSubmitted, IsRead = false, CreatedAt = now.AddDays(-1) });
        await db.Notifications.AddRangeAsync(notifications); await db.SaveChangesAsync();

        Console.WriteLine($"[DataSeeder] Exam+insights done — {attempts.Count} attempts, {results.Count} results, {sectionResults.Count} section results, {flags.Count} flags, {rankings.Count} rankings, {progress.Count} progress, {readiness.Count} readiness, {skillGaps.Count} skill gaps, {notifications.Count} notifications.");
    }

    // ── Helpers ─────────────────────────────────────────────────────────────────
    private static Assessment BuildAssessment(string name, string desc, Guid companyId, Guid hrId, int duration, AssessmentDifficulty difficulty, DateTime now, bool reusable)
    {
        var s1 = new AssessmentSection { Id = Guid.NewGuid(), Name = "Core Concepts", Type = SectionType.Technical, WeightPercentage = 60, Difficulty = difficulty, OrderIndex = 0, CreatedAt = now };
        var s2 = new AssessmentSection { Id = Guid.NewGuid(), Name = "Practical Scenarios", Type = SectionType.General, WeightPercentage = 40, Difficulty = difficulty, OrderIndex = 1, CreatedAt = now };
        AddMCQs(s1, now, difficulty, 5); AddMCQs(s2, now, difficulty, 3);
        return new Assessment { Id = Guid.NewGuid(), CompanyId = companyId, CreatedByHRId = hrId, Name = name, Description = desc, Instructions = "Answer all questions. You can flag questions for review.", DurationMinutes = duration, Difficulty = difficulty, Status = AssessmentStatus.Published, IsReusable = reusable, CreatedAt = now, Sections = new List<AssessmentSection> { s1, s2 } };
    }

    private static Assessment BuildPracticeAssessment(string name, string desc, Guid hrId, int duration, AssessmentDifficulty difficulty, DateTime now, string topicSectionName)
    {
        var s1 = new AssessmentSection { Id = Guid.NewGuid(), Name = topicSectionName, Type = SectionType.Technical, WeightPercentage = 70, Difficulty = difficulty, OrderIndex = 0, CreatedAt = now };
        var s2 = new AssessmentSection { Id = Guid.NewGuid(), Name = "Applied Scenarios", Type = SectionType.General, WeightPercentage = 30, Difficulty = difficulty, OrderIndex = 1, CreatedAt = now };
        AddMCQs(s1, now, difficulty, 5); AddMCQs(s2, now, difficulty, 3);
        return new Assessment { Id = Guid.NewGuid(), CompanyId = PlatformCompanyId, CreatedByHRId = hrId, Name = name, Description = desc, Instructions = "Practice freely — your scores feed your readiness profile.", DurationMinutes = duration, Difficulty = difficulty, Status = AssessmentStatus.Published, IsReusable = true, CreatedAt = now, Sections = new List<AssessmentSection> { s1, s2 } };
    }

    private static void AddMCQs(AssessmentSection section, DateTime now, AssessmentDifficulty difficulty, int count)
    {
        var qs = GenerateSampleQuestions(difficulty, count, now);
        for (int i = 0; i < qs.Count; i++)
            section.AssessmentQuestions.Add(new AssessmentQuestion { Id = Guid.NewGuid(), QuestionId = qs[i].Id, OrderIndex = i, CreatedAt = now, Question = qs[i] });
    }

    private static List<Question> GenerateSampleQuestions(AssessmentDifficulty difficulty, int count, DateTime now)
    {
        var bank = new (string, (string, bool)[])[]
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
            result.Add(new Question
            {
                Id = Guid.NewGuid(), Text = text, Type = QuestionType.SingleChoice, Difficulty = difficulty,
                ScorePoints = difficulty == AssessmentDifficulty.Hard ? 15 : difficulty == AssessmentDifficulty.Medium ? 10 : 5,
                Category = QuestionCategory.General, CreatedAt = now,
                Options = opts.Select((o, idx) => new QuestionOption { Id = Guid.NewGuid(), Text = o.Item1, IsCorrect = o.Item2, OrderIndex = idx, CreatedAt = now }).ToList(),
            });
        }
        return result;
    }

    private static HiringCampaign BuildCampaign(string title, string dept, EmploymentType empType, WorkMode workMode, string location, Guid companyId, Guid hrId, decimal salMin, decimal salMax, int positions, string edu, string description, string[] requiredSkills, string[] preferredSkills, int daysUntilDeadline, CampaignStatus status, DateTime now)
    {
        return new HiringCampaign
        {
            Id = Guid.NewGuid(), CompanyId = companyId, CreatedByHRId = hrId, Title = title, Department = dept, EmploymentType = empType, WorkMode = workMode,
            Location = location, SalaryMin = salMin, SalaryMax = salMax, Description = description,
            Responsibilities = $"- Lead {dept.ToLower()} initiatives\n- Collaborate with cross-functional teams\n- Participate in code/design reviews",
            Benefits = "Health insurance, flexible hours, annual bonus, remote-friendly culture",
            RequiredExperienceYears = 2, EducationLevel = edu, ApplicationDeadline = now.AddDays(daysUntilDeadline), NumberOfPositions = positions,
            RequireAssessment = true, EnableAutomaticFiltering = true, RequireCoverLetter = false, EnableBehavioralMonitoring = true,
            Status = status, CreatedAt = now.AddDays(-rng2.Next(10, 90)),
            Skills = requiredSkills.Select(s => new CampaignSkill { Id = Guid.NewGuid(), SkillName = s, IsRequired = true, CreatedAt = now })
                         .Concat(preferredSkills.Select(s => new CampaignSkill { Id = Guid.NewGuid(), SkillName = s, IsRequired = false, CreatedAt = now })).ToList(),
        };
    }

    private static readonly Random rng2 = new Random(7);
}
