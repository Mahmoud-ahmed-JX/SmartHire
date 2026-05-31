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
/// Seeds a LARGE, realistic and internally-consistent demo dataset that exercises
/// every major backend/frontend page:
///   • 5 companies (+ company settings) and 5 HR users
///   • ~55 candidates with varied seniority and per-skill proficiency
///   • 8 company assessments built from the 4 business section types
///     (Technical, Coding, SoftSkills, Behavioral) — General is used only in a
///     single clearly-labelled fallback assessment
///   • 8 reusable platform practice assessments
///   • 16 campaigns covering every status / employment type / work mode / dept
///   • applications across all 8 statuses (+ status history)
///   • anti-cheat configs, threshold rule sets and saved jobs
///   • attempts whose section results, overall/technical/soft scores all match
///     the ScoringService weighting model (no impossible data)
///   • progress series, readiness, skill gaps, behavior events, flags, rankings
///   • notifications of every type (read/unread, recent/older)
/// Deterministic (fixed RNG seeds) and idempotent — designed to run once on a
/// fresh database.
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
        "Hamza","Leila","Ziad","Farida","Mostafa","Habiba","Seif","Malak","Nada","Yara","Marwan","Rana","Ali","Huda"
    };

    private static readonly string[] LastNames =
    {
        "Johnson","Gonzalez","Hassan","Sharma","Williams","Andersen","Al-Rashid","Wei","Brown","Smith","Khan","Ahmed","Ali",
        "Mahmoud","Ibrahim","Said","Mansour","Farouk","Hamed","Nasser","Tawfik","Salem","Aziz","Kamal","Rashad","Sabry",
        "Garcia","Martinez","Lopez","Chen","Patel","Nguyen","Kim","Park","Lee","Okafor","Adebayo","Mensah","Diallo","Toure"
    };

    private static readonly string[] Locations =
    {
        "Cairo, Egypt","Alexandria, Egypt","Giza, Egypt","Assiut, Egypt","Riyadh, Saudi Arabia","Jeddah, Saudi Arabia",
        "Dubai, UAE","Abu Dhabi, UAE","Remote","Amman, Jordan","Beirut, Lebanon","Casablanca, Morocco","Remote",
        "London, UK","Berlin, Germany","Remote","Doha, Qatar","Istanbul, Turkey"
    };

    // Skill domains — each candidate gets one domain so their data is coherent.
    private static readonly (string Domain, string[] Skills)[] SkillDomains =
    {
        ("Frontend",   new[] { "React", "TypeScript", "CSS", "Next.js", "Redux", "Testing" }),
        ("Backend",    new[] { "C#", ".NET", "SQL", "Docker", "REST APIs", "Microservices" }),
        ("Data",       new[] { "Python", "SQL", "Machine Learning", "TensorFlow", "Pandas", "Statistics" }),
        ("DevOps",     new[] { "Kubernetes", "Terraform", "AWS", "Docker", "CI/CD", "Linux" }),
        ("Mobile",     new[] { "Swift", "SwiftUI", "Kotlin", "React Native", "iOS", "Android" }),
        ("FullStack",  new[] { "Node.js", "React", "PostgreSQL", "GraphQL", "TypeScript", "System Design" }),
    };

    // Per-skill proficiency (NOT the same vocabulary as overall seniority).
    private static readonly string[] ProficiencyLevels = { "Beginner", "Intermediate", "Advanced", "Expert" };
    // Overall candidate seniority — matches the frontend "Experience Level" options.
    private static readonly string[] SeniorityLevels = { "Junior", "Mid-Level", "Senior", "Lead" };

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

    // ════════════════════════════════════════════════════════════════════════
    //  PART 1 — base data (companies, HR, candidates, assessments, campaigns,
    //  applications, anti-cheat, saved jobs)
    // ════════════════════════════════════════════════════════════════════════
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

        // ── Companies (5) + settings ───────────────────────────────────────────
        var companyDefs = new[]
        {
            (Name: "TechNova Inc.",          Industry: "Technology", Size: "51-200 employees",  Desc: "A fast-growing SaaS company building developer tools.",            Website: "https://technova.io",     Color: "#2563eb"),
            (Name: "FinBridge Group",        Industry: "Finance",    Size: "201-500 employees", Desc: "Leading fintech firm specializing in payment infrastructure.",     Website: "https://finbridge.com",   Color: "#0f766e"),
            (Name: "HealthPlus Solutions",   Industry: "Healthcare", Size: "11-50 employees",   Desc: "Digital health startup improving patient outcomes with AI.",       Website: "https://healthplus.io",   Color: "#dc2626"),
            (Name: "GreenLeaf Consulting",   Industry: "Consulting", Size: "201-500 employees", Desc: "Management consulting partner for sustainable transformation.",     Website: "https://greenleaf.com",   Color: "#16a34a"),
            (Name: "CloudWorks Labs",        Industry: "Technology", Size: "51-200 employees",  Desc: "Cloud-native platform and reliability engineering specialists.",   Website: "https://cloudworks.io",   Color: "#7c3aed"),
        };
        var companies = new Company[companyDefs.Length];
        var companySettings = new List<CompanySetting>();
        for (int i = 0; i < companyDefs.Length; i++)
        {
            var d = companyDefs[i];
            companies[i] = new Company
            {
                Id = Guid.NewGuid(), Name = d.Name, Industry = d.Industry, CompanySize = d.Size,
                Description = d.Desc, Website = d.Website,
                ContactEmail = $"careers@{d.Website.Replace("https://", "")}", Address = "1 Innovation Way", CreatedAt = now,
            };
            companySettings.Add(new CompanySetting
            {
                Id = Guid.NewGuid(), CompanyId = companies[i].Id, DefaultLanguage = "en",
                DefaultTimeZone = i < 3 ? "Africa/Cairo" : "Asia/Riyadh",
                EmailFromName = d.Name, BrandingPrimaryColor = d.Color, CreatedAt = now,
            });
        }
        await db.Companies.AddRangeAsync(companies);
        await db.SaveChangesAsync();
        await db.CompanySettings.AddRangeAsync(companySettings);
        await db.SaveChangesAsync();

        // ── HR users (1 per company) ───────────────────────────────────────────
        var hrData = new[]
        {
            ("Sarah Mitchell", "sarah.hr@technova.io",   0, "Head of Engineering Recruitment"),
            ("James Park",     "james.hr@finbridge.com", 1, "Talent Acquisition Lead"),
            ("Aisha Okafor",   "aisha.hr@healthplus.io", 2, "HR Manager"),
            ("Luca Ferrari",   "luca.hr@greenleaf.com",  3, "HR Director"),
            ("Nadia Haddad",   "nadia.hr@cloudworks.io", 4, "People Operations Lead"),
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

        // ── Candidates (large, varied pool) ─────────────────────────────────────
        const int candidateCount = 55;
        var candidates = new List<CandidateProfile>();
        var usedEmails = new HashSet<string>();
        for (int i = 0; i < candidateCount; i++)
        {
            var first = FirstNames[rng.Next(FirstNames.Length)];
            var last = LastNames[rng.Next(LastNames.Length)];
            var email = $"{first.ToLower()}.{last.ToLower().Replace("'", "").Replace("-", "")}{i}@example.com";
            if (!usedEmails.Add(email)) continue;

            var domain = SkillDomains[rng.Next(SkillDomains.Length)];
            // Overall seniority (Junior/Mid-Level/Senior/Lead) is independent of per-skill proficiency.
            int seniorityIdx = rng.Next(SeniorityLevels.Length);
            var seniority = SeniorityLevels[seniorityIdx];
            int expYears = seniorityIdx switch { 0 => rng.Next(0, 2), 1 => rng.Next(2, 5), 2 => rng.Next(5, 9), _ => rng.Next(9, 16) };
            var location = Locations[rng.Next(Locations.Length)];

            // ~1 in 8 candidates is intentionally "incomplete" (sparse profile) to exercise empty/partial UI states.
            bool incomplete = i % 8 == 0;
            int skillCount = incomplete ? rng.Next(1, 3) : rng.Next(3, domain.Skills.Length + 1);
            var skills = domain.Skills.OrderBy(_ => rng.Next()).Take(skillCount).ToArray();

            var user = new ApplicationUser { UserName = email, Email = email, FullName = $"{first} {last}", EmailConfirmed = true, CreatedAt = now };
            if (!(await um.CreateAsync(user, DefaultPassword)).Succeeded) continue;
            await um.AddToRoleAsync(user, "Candidate");

            var cp = new CandidateProfile
            {
                Id = Guid.NewGuid(), UserId = user.Id,
                FirstName = first, LastName = last,
                Phone = incomplete ? null : $"+20 1{rng.Next(0, 3)}{rng.Next(10000000, 99999999)}",
                Location = location, SkillLevel = seniority,
                ProfessionalSummary = incomplete ? null
                    : $"{seniority} {domain.Domain} engineer with {expYears} year(s) of experience in {string.Join(", ", skills.Take(3))}.",
                GitHubUrl = incomplete ? null : $"https://github.com/{first.ToLower()}{last.ToLower()}",
                PortfolioUrl = (!incomplete && i % 3 == 0) ? $"https://{first.ToLower()}{last.ToLower()}.dev" : null,
                CreatedAt = now,
                Skills = skills.Select(s => new CandidateSkill { Id = Guid.NewGuid(), SkillName = s, Level = ProficiencyLevels[rng.Next(ProficiencyLevels.Length)], CreatedAt = now }).ToList(),
            };

            if (!incomplete)
            {
                int expEntries = expYears >= 6 ? 2 : 1;
                for (int e = 0; e < expEntries; e++)
                {
                    var startYearsAgo = Math.Max(1, expYears - e * 3);
                    cp.Experience.Add(new CandidateExperience
                    {
                        Id = Guid.NewGuid(), CandidateProfileId = cp.Id,
                        Company = PastCompanies[rng.Next(PastCompanies.Length)],
                        Position = $"{(e == 0 && seniorityIdx >= 2 ? "Senior " : "")}{domain.Domain} Developer",
                        StartDate = now.AddYears(-startYearsAgo),
                        EndDate = e == 0 ? null : now.AddYears(-Math.Max(0, startYearsAgo - 2)),
                        Description = $"Worked on {domain.Domain.ToLower()} systems using {string.Join(", ", skills.Take(2))}.",
                        CreatedAt = now,
                    });
                }

                var deg = Degrees[rng.Next(Degrees.Length)];
                cp.Education.Add(new CandidateEducation
                {
                    Id = Guid.NewGuid(), CandidateProfileId = cp.Id,
                    Institution = Universities[rng.Next(Universities.Length)],
                    Degree = deg.Degree, FieldOfStudy = deg.Field,
                    StartDate = now.AddYears(-(expYears + 4)), EndDate = now.AddYears(-Math.Max(0, expYears)),
                    CreatedAt = now,
                });
            }

            candidates.Add(cp);
        }
        await db.CandidateProfiles.AddRangeAsync(candidates);
        await db.SaveChangesAsync();

        // ── Company assessments (8) — built from the 4 business section types ───
        // Structures: A Tech+Coding · B Tech+Soft · C Tech+Coding+Soft · D all four
        //             E Behavioral+Soft · F Tech+General (single demo fallback).
        var techHr = hrProfiles[0]; var finHr = hrProfiles[1]; var hlHr = hrProfiles[2]; var glHr = hrProfiles[3]; var cwHr = hrProfiles[4];
        var assessments = new List<Assessment>
        {
            // 0 — Structure C (Technical 40 / Coding 35 / Soft 25)
            BuildAssessment("Frontend Engineering Assessment", "React, TypeScript and modern CSS plus a coding round.", companies[0].Id, techHr.Id, 60, AssessmentDifficulty.Medium, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 40, 5), ("Coding Challenge", SectionType.Coding, 35, 5), ("Soft Skills", SectionType.SoftSkills, 25, 4)),
            // 1 — Structure A (Technical 50 / Coding 50)
            BuildAssessment("Backend & Platform Assessment", "API design, databases and algorithmic coding.", companies[0].Id, techHr.Id, 75, AssessmentDifficulty.Hard, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 50, 6), ("Coding Challenge", SectionType.Coding, 50, 6)),
            // 2 — Structure D (Technical 30 / Coding 30 / Soft 20 / Behavioral 20)
            BuildAssessment("Fintech Engineering Assessment", "Payments, security, coding and judgement.", companies[1].Id, finHr.Id, 70, AssessmentDifficulty.Medium, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 30, 5), ("Coding Challenge", SectionType.Coding, 30, 5), ("Soft Skills", SectionType.SoftSkills, 20, 4), ("Behavioral", SectionType.Behavioral, 20, 4)),
            // 3 — Structure B (Technical 70 / Soft 30)
            BuildAssessment("Risk & Compliance Assessment", "Financial knowledge with communication scenarios.", companies[1].Id, finHr.Id, 50, AssessmentDifficulty.Medium, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 70, 6), ("Soft Skills", SectionType.SoftSkills, 30, 4)),
            // 4 — Structure C (Technical 40 / Coding 35 / Soft 25)
            BuildAssessment("Healthcare Data Assessment", "Health-data standards, SQL coding and collaboration.", companies[2].Id, hlHr.Id, 60, AssessmentDifficulty.Medium, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 40, 5), ("Coding Challenge", SectionType.Coding, 35, 5), ("Soft Skills", SectionType.SoftSkills, 25, 4)),
            // 5 — Structure E (Behavioral 50 / Soft 50)
            BuildAssessment("Consulting Aptitude Assessment", "Behavioral judgement and communication only.", companies[3].Id, glHr.Id, 45, AssessmentDifficulty.Easy, AssessmentStatus.Published, false, now,
                ("Behavioral", SectionType.Behavioral, 50, 5), ("Soft Skills", SectionType.SoftSkills, 50, 5)),
            // 6 — Structure D (Technical 30 / Coding 30 / Soft 20 / Behavioral 20)
            BuildAssessment("Cloud Engineering Assessment", "Cloud/infra knowledge, coding, teamwork and judgement.", companies[4].Id, cwHr.Id, 75, AssessmentDifficulty.Hard, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 30, 5), ("Coding Challenge", SectionType.Coding, 30, 5), ("Soft Skills", SectionType.SoftSkills, 20, 4), ("Behavioral", SectionType.Behavioral, 20, 4)),
            // 7 — Structure F (Technical 60 / General 40) — the ONLY assessment that uses General.
            BuildAssessment("General Aptitude (Demo Fallback)", "Mixed technical + general aptitude. Demo fallback that intentionally keeps a General section.", companies[4].Id, cwHr.Id, 40, AssessmentDifficulty.Easy, AssessmentStatus.Published, false, now,
                ("Technical Knowledge", SectionType.Technical, 60, 5), ("General Aptitude", SectionType.General, 40, 3)),
        };
        await db.Assessments.AddRangeAsync(assessments);
        await db.SaveChangesAsync();

        // ── Platform practice assessments (8, reusable) ─────────────────────────
        var platformHr = await db.HRProfiles.FirstOrDefaultAsync(h => h.CompanyId == PlatformCompanyId);
        if (platformHr != null)
        {
            var practice = new List<Assessment>
            {
                BuildAssessment("JavaScript & React Practice", "Sharpen your React fundamentals and coding.", PlatformCompanyId, platformHr.Id, 45, AssessmentDifficulty.Medium, AssessmentStatus.Published, true, now,
                    ("React Fundamentals", SectionType.Technical, 60, 5), ("Coding Challenge", SectionType.Coding, 40, 4)),
                BuildAssessment("Algorithms & Data Structures Practice", "Classic DS&A problems.", PlatformCompanyId, platformHr.Id, 60, AssessmentDifficulty.Hard, AssessmentStatus.Published, true, now,
                    ("Coding Challenge", SectionType.Coding, 60, 6), ("CS Fundamentals", SectionType.Technical, 40, 4)),
                BuildAssessment("C# / .NET Backend Practice", "Backend fundamentals and coding.", PlatformCompanyId, platformHr.Id, 50, AssessmentDifficulty.Medium, AssessmentStatus.Published, true, now,
                    (".NET Knowledge", SectionType.Technical, 60, 5), ("Coding Challenge", SectionType.Coding, 40, 4)),
                BuildAssessment("SQL & Database Practice", "Query design and data modeling.", PlatformCompanyId, platformHr.Id, 40, AssessmentDifficulty.Medium, AssessmentStatus.Published, true, now,
                    ("SQL & Databases", SectionType.Technical, 100, 6)),
                BuildAssessment("System Design Practice", "Scalable architecture plus communication.", PlatformCompanyId, platformHr.Id, 55, AssessmentDifficulty.Hard, AssessmentStatus.Published, true, now,
                    ("System Design", SectionType.Technical, 60, 5), ("Communication", SectionType.SoftSkills, 40, 4)),
                BuildAssessment("Communication & Soft Skills Practice", "Scenario-based soft skills.", PlatformCompanyId, platformHr.Id, 30, AssessmentDifficulty.Easy, AssessmentStatus.Published, true, now,
                    ("Communication", SectionType.SoftSkills, 60, 5), ("Workplace Behavior", SectionType.Behavioral, 40, 4)),
                BuildAssessment("Behavioral Judgment Practice", "Workplace judgement and ethics.", PlatformCompanyId, platformHr.Id, 30, AssessmentDifficulty.Easy, AssessmentStatus.Published, true, now,
                    ("Behavioral Judgment", SectionType.Behavioral, 60, 5), ("Soft Skills", SectionType.SoftSkills, 40, 4)),
                BuildAssessment("Coding Challenge Practice", "Pure coding drills with a knowledge warm-up.", PlatformCompanyId, platformHr.Id, 60, AssessmentDifficulty.Hard, AssessmentStatus.Published, true, now,
                    ("Coding Challenge", SectionType.Coding, 70, 6), ("CS Fundamentals", SectionType.Technical, 30, 3)),
            };
            await db.Assessments.AddRangeAsync(practice);
            await db.SaveChangesAsync();
        }

        // ── Campaigns (16) — 12 Published, 2 Closed, 2 Draft ───────────────────
        // AssessIdx >= 0 links the campaign to assessments[AssessIdx]; -1 = no assessment.
        var campaignDefs = new (string Title, string Dept, EmploymentType Emp, WorkMode Mode, string Loc, int CIdx, int HrIdx, decimal Min, decimal Max, int Pos, string[] Req, string[] Pref, int AssessIdx, CampaignStatus Status)[]
        {
            ("Senior Frontend Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",0,0,120_000,160_000,3,new[]{"React","TypeScript","GraphQL"},new[]{"Next.js","CSS"},0,CampaignStatus.Published),
            ("Backend Engineer – Platform","Engineering",EmploymentType.FullTime,WorkMode.Hybrid,"Cairo, Egypt",0,0,100_000,140_000,3,new[]{"C#",".NET","Docker"},new[]{"Kubernetes"},1,CampaignStatus.Published),
            ("Junior React Developer","Engineering",EmploymentType.Internship,WorkMode.Onsite,"Alexandria, Egypt",0,0,18_000,30_000,4,new[]{"React","JavaScript","CSS"},new[]{"TypeScript"},0,CampaignStatus.Published),
            ("Cloud DevOps Engineer","Engineering",EmploymentType.FullTime,WorkMode.Remote,"Remote",4,4,110_000,150_000,2,new[]{"Kubernetes","AWS","Terraform"},new[]{"CI/CD"},6,CampaignStatus.Published),
            ("Full-Stack Fintech Engineer","Engineering",EmploymentType.FullTime,WorkMode.Hybrid,"Jeddah, Saudi Arabia",1,1,95_000,130_000,3,new[]{"Node.js","PostgreSQL","REST APIs"},new[]{"Redis"},2,CampaignStatus.Published),
            ("Risk & Compliance Analyst","Security",EmploymentType.FullTime,WorkMode.Onsite,"Dubai, UAE",1,1,70_000,95_000,2,new[]{"Financial Analysis","SQL"},new[]{"Python"},3,CampaignStatus.Published),
            ("Mobile Engineer – iOS","Engineering",EmploymentType.Contract,WorkMode.Remote,"Remote",4,4,80_000,110_000,2,new[]{"Swift","SwiftUI","iOS"},new[]{"Kotlin"},-1,CampaignStatus.Published),
            ("Healthcare Data Engineer","Data",EmploymentType.FullTime,WorkMode.Remote,"Remote",2,2,85_000,115_000,2,new[]{"Python","SQL","Machine Learning"},new[]{"Pandas"},4,CampaignStatus.Published),
            ("Clinical Data Analyst","Data",EmploymentType.PartTime,WorkMode.Hybrid,"Giza, Egypt",2,2,30_000,50_000,2,new[]{"SQL","Statistics","Python"},new[]{"Pandas"},4,CampaignStatus.Published),
            ("Management Consultant","Product",EmploymentType.FullTime,WorkMode.Hybrid,"Cairo, Egypt",3,3,90_000,120_000,3,new[]{"Communication","Problem Solving"},new[]{"Strategy"},5,CampaignStatus.Published),
            ("UX / Product Designer","Design",EmploymentType.FullTime,WorkMode.Remote,"Remote",3,3,70_000,100_000,2,new[]{"Figma","UX Research"},new[]{"Prototyping"},-1,CampaignStatus.Published),
            ("Site Reliability Engineer","Engineering",EmploymentType.FullTime,WorkMode.Hybrid,"Assiut, Egypt",4,4,100_000,140_000,2,new[]{"Kubernetes","Linux","Docker"},new[]{"AWS"},7,CampaignStatus.Published),
            ("Freelance Frontend Developer","Engineering",EmploymentType.Freelance,WorkMode.Remote,"Remote",0,0,0,0,1,new[]{"React","CSS"},new[]{"TypeScript"},0,CampaignStatus.Closed),
            ("Seasonal Support Engineer","Product",EmploymentType.Temporary,WorkMode.Onsite,"Cairo, Egypt",1,1,25_000,40_000,5,new[]{"Communication","Troubleshooting"},new[]{"SQL"},-1,CampaignStatus.Closed),
            ("HR Coordinator","HR",EmploymentType.FullTime,WorkMode.Onsite,"Cairo, Egypt",3,3,40_000,60_000,1,new[]{"Recruiting","Communication"},new[]{"HRIS"},-1,CampaignStatus.Draft),
            ("Principal Security Engineer","Security",EmploymentType.FullTime,WorkMode.Remote,"Remote",4,4,140_000,180_000,1,new[]{"Security","Cryptography","Cloud"},new[]{"Pentest"},6,CampaignStatus.Draft),
        };
        var campaigns = new List<HiringCampaign>();
        foreach (var c in campaignDefs)
        {
            var deadline = c.Status switch
            {
                CampaignStatus.Closed => now.AddDays(-rng.Next(10, 40)),
                CampaignStatus.Draft => now.AddDays(rng.Next(30, 80)),
                _ => now.AddDays(rng.Next(20, 70)),
            };
            campaigns.Add(BuildCampaign(c.Title, c.Dept, c.Emp, c.Mode, c.Loc, companies[c.CIdx].Id, hrProfiles[c.HrIdx].Id,
                c.Min, c.Max, c.Pos, "Bachelor", $"Join {companyDefs[c.CIdx].Name} as a {c.Title}.", c.Req, c.Pref, deadline, c.Status, now));
        }
        await db.HiringCampaigns.AddRangeAsync(campaigns);
        await db.SaveChangesAsync();

        // ── Link campaigns that declare an assessment ──────────────────────────
        var links = new List<CampaignAssessment>();
        var antiCheat = new List<AntiCheatConfig>();
        var thresholds = new List<ThresholdRuleSet>();
        for (int i = 0; i < campaignDefs.Length; i++)
        {
            int aIdx = campaignDefs[i].AssessIdx;
            if (aIdx < 0) continue;
            links.Add(new CampaignAssessment
            {
                Id = Guid.NewGuid(), CampaignId = campaigns[i].Id, AssessmentId = assessments[aIdx].Id,
                StartDateTime = now.AddDays(-30), EndDateTime = now.AddDays(60), AttemptsAllowed = 2, IsActive = true, CreatedAt = now,
            });
            antiCheat.Add(new AntiCheatConfig
            {
                Id = Guid.NewGuid(), CampaignId = campaigns[i].Id,
                TimerEnforcement = true, RandomizeQuestions = i % 2 == 0, RandomizeAnswers = i % 3 == 0,
                TabSwitchDetection = true, FocusLossDetection = true, TrackTimePerQuestion = true, TrackAnswerChanges = true,
                MaxTabSwitches = 3, MaxFocusLosses = 5, AutoSubmitOnViolation = i % 4 == 0,
                CameraDetectionEnabled = i % 3 == 0, RequireCameraOn = i % 5 == 0, MaxCameraViolations = 3, CreatedAt = now,
            });
            thresholds.Add(new ThresholdRuleSet
            {
                Id = Guid.NewGuid(), CampaignId = campaigns[i].Id,
                MinimumOverallScore = 60, MinimumTechnicalScore = 55, MinimumSoftSkillsScore = 40,
                MaxAllowedTabSwitches = 3, MaxAllowedFocusLosses = 5, MaxAllowedCameraViolations = 3,
                AutoQualify = true, AutoReject = i % 3 == 0, MarkForReview = true, CreatedAt = now,
            });
        }
        await db.CampaignAssessments.AddRangeAsync(links);
        await db.SaveChangesAsync();
        await db.AntiCheatConfigs.AddRangeAsync(antiCheat);
        await db.ThresholdRuleSets.AddRangeAsync(thresholds);
        await db.SaveChangesAsync();

        // ── Applications — every candidate applies to 1-3 non-Draft campaigns ──
        var openCampaignIdx = Enumerable.Range(0, campaignDefs.Length)
            .Where(i => campaignDefs[i].Status != CampaignStatus.Draft).ToArray();
        var statusCycle = new[]
        {
            ApplicationStatus.Submitted, ApplicationStatus.AssessmentPending, ApplicationStatus.AssessmentCompleted,
            ApplicationStatus.Qualified, ApplicationStatus.Shortlisted, ApplicationStatus.Hired,
            ApplicationStatus.Rejected, ApplicationStatus.Withdrawn,
        };
        var applications = new List<JobApplication>();
        var statusHistory = new List<ApplicationStatusHistory>();
        int statusIdx = 0;
        foreach (var cand in candidates)
        {
            int appsForCand = rng.Next(1, 4);
            var chosen = openCampaignIdx.OrderBy(_ => rng.Next()).Take(appsForCand);
            foreach (var ci in chosen)
            {
                var status = statusCycle[statusIdx++ % statusCycle.Length];
                var submittedAt = now.AddDays(-rng.Next(2, 75));
                var app = new JobApplication
                {
                    Id = Guid.NewGuid(), CampaignId = campaigns[ci].Id, CandidateProfileId = cand.Id,
                    Status = status, SubmittedAt = submittedAt, CreatedAt = submittedAt,
                };
                applications.Add(app);

                statusHistory.Add(new ApplicationStatusHistory { Id = Guid.NewGuid(), JobApplicationId = app.Id, FromStatus = ApplicationStatus.Submitted, ToStatus = ApplicationStatus.Submitted, ChangedAt = submittedAt, CreatedAt = submittedAt });
                if (status != ApplicationStatus.Submitted)
                {
                    // realistic intermediate step toward the final status
                    var midStatus = status is ApplicationStatus.Hired or ApplicationStatus.Shortlisted or ApplicationStatus.Qualified
                        ? ApplicationStatus.AssessmentCompleted : ApplicationStatus.AssessmentPending;
                    if (midStatus != status)
                        statusHistory.Add(new ApplicationStatusHistory { Id = Guid.NewGuid(), JobApplicationId = app.Id, FromStatus = ApplicationStatus.Submitted, ToStatus = midStatus, ChangedAt = submittedAt.AddDays(1), CreatedAt = submittedAt.AddDays(1) });
                    statusHistory.Add(new ApplicationStatusHistory { Id = Guid.NewGuid(), JobApplicationId = app.Id, FromStatus = midStatus == status ? ApplicationStatus.Submitted : midStatus, ToStatus = status, ChangedAt = submittedAt.AddDays(3), CreatedAt = submittedAt.AddDays(3) });
                }
            }
        }
        await db.JobApplications.AddRangeAsync(applications);
        await db.ApplicationStatusHistory.AddRangeAsync(statusHistory);
        await db.SaveChangesAsync();

        // ── Saved jobs — only Published campaigns; some candidates 0, some 3-5 ─
        var publishedCampaignIdx = Enumerable.Range(0, campaignDefs.Length)
            .Where(i => campaignDefs[i].Status == CampaignStatus.Published).ToArray();
        var savedJobs = new List<CandidateSavedJob>();
        for (int i = 0; i < candidates.Count; i++)
        {
            // ~40% of candidates save 3-5 jobs from different companies; the rest save none.
            if (i % 5 >= 2) continue;
            int saveCount = rng.Next(3, 6);
            var picks = publishedCampaignIdx.OrderBy(_ => rng.Next()).Take(saveCount);
            foreach (var ci in picks)
                savedJobs.Add(new CandidateSavedJob { Id = Guid.NewGuid(), CandidateProfileId = candidates[i].Id, CampaignId = campaigns[ci].Id, SavedAt = now.AddDays(-rng.Next(1, 30)), CreatedAt = now });
        }
        await db.CandidateSavedJobs.AddRangeAsync(savedJobs);
        await db.SaveChangesAsync();

        Console.WriteLine($"[DataSeeder] Done — {companies.Length} companies, {hrProfiles.Count} HR, {candidates.Count} candidates, {assessments.Count} assessments, {campaigns.Count} campaigns, {applications.Count} applications, {savedJobs.Count} saved jobs.");
    }

    // ════════════════════════════════════════════════════════════════════════
    //  PART 2 — exam + insights data (filled in below)
    // ════════════════════════════════════════════════════════════════════════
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

        // Linked assessments (full question graph) + the campaigns/companies behind them.
        var links = await db.CampaignAssessments
            .Include(ca => ca.Assessment).ThenInclude(a => a.Sections).ThenInclude(s => s.AssessmentQuestions).ThenInclude(aq => aq.Question).ThenInclude(q => q.Options)
            .ToListAsync();
        var linkByCampaign = links.GroupBy(l => l.CampaignId).ToDictionary(g => g.Key, g => g.First());
        var linkedCampaignIds = linkByCampaign.Keys.ToList();

        var campaignCompany = (await db.HiringCampaigns.ToListAsync()).ToDictionary(c => c.Id, c => c.CompanyId);
        var companyName = (await db.Companies.ToListAsync()).ToDictionary(c => c.Id, c => c.Name);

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

        // Score band per application status (statuses that imply a completed attempt).
        (int lo, int hi)? Band(ApplicationStatus s) => s switch
        {
            ApplicationStatus.Hired => (88, 98),
            ApplicationStatus.Shortlisted => (80, 92),
            ApplicationStatus.Qualified => (70, 86),
            ApplicationStatus.AssessmentCompleted => (55, 82),
            ApplicationStatus.Rejected => (25, 55),
            _ => null,
        };

        // Per-company analytics "personality" so HR dashboards differ.
        (int tech, int soft, bool flagProne, bool inProgressProne) Bias(string name) => name switch
        {
            "TechNova Inc." => (12, -10, false, false),    // strong tech, weaker soft
            "CloudWorks Labs" => (10, 6, false, false),    // high pass rate
            "GreenLeaf Consulting" => (0, 0, true, false), // more integrity flags
            "HealthPlus Solutions" => (0, 0, false, true), // more in-progress / low completion
            _ => (0, 0, false, false),                     // FinBridge — balanced
        };

        int rankCounter = 0, autoSubmitTick = 0;
        foreach (var app in applications.OrderBy(a => a.SubmittedAt))
        {
            var assessment = linkByCampaign[app.CampaignId].Assessment;
            var sections = assessment.Sections.OrderBy(s => s.OrderIndex).ToList();
            if (sections.Sum(s => s.AssessmentQuestions.Count) == 0) continue;

            var cName = companyName.TryGetValue(campaignCompany[app.CampaignId], out var nm) ? nm : "";
            var bias = Bias(cName);

            bool inProgress = app.Status == ApplicationStatus.AssessmentPending
                && (bias.inProgressProne ? rng.Next(3) != 0 : rng.Next(2) == 0);
            var band = Band(app.Status);
            if (band == null && !inProgress) continue; // Submitted / Withdrawn / pending-no-attempt → no attempt

            var startedAt = app.SubmittedAt.AddDays(rng.Next(1, 4));
            var attemptId = Guid.NewGuid();

            if (inProgress)
            {
                attempts.Add(new AssessmentAttempt
                {
                    Id = attemptId, AssessmentId = assessment.Id, CampaignId = app.CampaignId, JobApplicationId = app.Id,
                    CandidateProfileId = app.CandidateProfileId, Mode = AttemptMode.Real, Status = AttemptStatus.InProgress,
                    StartedAt = startedAt, SubmittedAt = null, ExpiresAt = startedAt.AddMinutes(assessment.DurationMinutes),
                    TotalScore = 0, TechnicalScore = 0, SoftSkillsScore = 0, Percentage = 0, PassedThreshold = false,
                    IntegrityStatus = IntegrityStatus.Clean, TabSwitchCount = 0, FocusLossCount = 0, CreatedAt = startedAt,
                });
                continue;
            }

            int target = rng.Next(band!.Value.lo, band.Value.hi + 1);
            var sc = BuildScores(sections, target, bias.tech, bias.soft, rng);

            int tabs = sc.Overall < 50 ? rng.Next(4, 14) : sc.Overall < 75 ? rng.Next(0, 4) : rng.Next(0, 2);
            int focus = sc.Overall < 50 ? rng.Next(5, 16) : sc.Overall < 75 ? rng.Next(1, 5) : rng.Next(0, 2);
            if (bias.flagProne) { tabs += rng.Next(2, 6); focus += rng.Next(2, 6); }
            var integ = (tabs >= 10 || focus >= 12) ? IntegrityStatus.Disqualified
                : (tabs >= 7 || focus >= 8) ? IntegrityStatus.Flagged
                : (tabs >= 3 || focus >= 4) ? IntegrityStatus.Warning : IntegrityStatus.Clean;

            bool autoSubmit = (++autoSubmitTick % 9 == 0);
            var status = autoSubmit ? AttemptStatus.AutoSubmitted : AttemptStatus.Submitted;
            var submittedAt = startedAt.AddMinutes(assessment.DurationMinutes * (autoSubmit ? 1.0 : 0.7));

            attempts.Add(new AssessmentAttempt
            {
                Id = attemptId, AssessmentId = assessment.Id, CampaignId = app.CampaignId, JobApplicationId = app.Id,
                CandidateProfileId = app.CandidateProfileId, Mode = AttemptMode.Real, Status = status,
                StartedAt = startedAt, SubmittedAt = submittedAt, ExpiresAt = startedAt.AddMinutes(assessment.DurationMinutes),
                TotalScore = sc.TotalScore, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft,
                Percentage = sc.Overall, PassedThreshold = sc.Overall >= 60,
                IntegrityStatus = integ, TabSwitchCount = tabs, FocusLossCount = focus, CreatedAt = startedAt,
            });

            for (int i = 0; i < sc.Answers.Count; i++)
            {
                var a = sc.Answers[i];
                answers.Add(new AssessmentAnswer { Id = Guid.NewGuid(), AttemptId = attemptId, QuestionId = a.QuestionId, SelectedOptionId = a.OptionId, IsCorrect = a.Correct, ScoreAwarded = a.Awarded, TimeSpentSeconds = rng.Next(20, 150), AnsweredAt = startedAt.AddMinutes(i * 1.5), CreatedAt = startedAt });
            }

            foreach (var s in sc.Sections)
                sectionResults.Add(new AssessmentSectionResult { Id = Guid.NewGuid(), AttemptId = attemptId, AssessmentSectionId = s.SectionId, Score = s.Score, MaxScore = s.MaxScore, Percentage = s.Pct, CreatedAt = startedAt });

            results.Add(new AssessmentResult { Id = Guid.NewGuid(), AttemptId = attemptId, OverallScore = sc.Overall, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft, PassedThreshold = sc.Overall >= 60, RecommendationStatus = Recommend(sc.Overall), CreatedAt = submittedAt });

            int durMax = Math.Max(3, assessment.DurationMinutes);
            for (int t = 0; t < Math.Min(tabs, 6); t++)
                behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.TabSwitch, OccurredAt = startedAt.AddMinutes(rng.Next(2, durMax)), Severity = SeverityLevel.Medium, CreatedAt = startedAt });
            for (int f = 0; f < Math.Min(focus, 4); f++)
                behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.FocusLoss, OccurredAt = startedAt.AddMinutes(rng.Next(2, durMax)), Severity = SeverityLevel.Low, CreatedAt = startedAt });
            if (sc.Overall < 60)
                behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.AnswerChanged, OccurredAt = startedAt.AddMinutes(rng.Next(2, durMax)), Severity = SeverityLevel.Low, CreatedAt = startedAt });
            if (autoSubmit)
                behaviorEvents.Add(new AssessmentBehaviorEvent { Id = Guid.NewGuid(), AttemptId = attemptId, EventType = BehaviorEventType.TimerExpired, OccurredAt = submittedAt, Severity = SeverityLevel.Medium, CreatedAt = startedAt });

            if (integ is IntegrityStatus.Warning or IntegrityStatus.Flagged or IntegrityStatus.Disqualified)
            {
                var sev = integ == IntegrityStatus.Disqualified ? SeverityLevel.High : integ == IntegrityStatus.Flagged ? SeverityLevel.Medium : SeverityLevel.Low;
                flags.Add(new BehavioralFlag
                {
                    Id = Guid.NewGuid(), AttemptId = attemptId, CandidateProfileId = app.CandidateProfileId, CampaignId = app.CampaignId,
                    FlagType = integ == IntegrityStatus.Disqualified ? "MultipleSuspiciousActivities" : integ == IntegrityStatus.Flagged ? "ExcessiveTabSwitching" : "MinorFocusLoss",
                    Severity = sev,
                    Description = $"{tabs} tab switch(es) and {focus} focus-loss event(s) detected during the attempt.",
                    IsResolved = rng.Next(2) == 0, CreatedAt = startedAt,
                });
            }

            decimal risk = Math.Min(tabs * 4 + focus * 2, 60);
            decimal skillMatch = rng.Next(55, 97);
            rankings.Add(new CandidateRankingResult
            {
                Id = Guid.NewGuid(), CampaignId = app.CampaignId, JobApplicationId = app.Id, CandidateProfileId = app.CandidateProfileId,
                OverallScore = sc.Overall, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft,
                SkillMatchScore = skillMatch, BehavioralRiskScore = risk,
                FinalScore = Math.Round(sc.Overall * 0.55m + skillMatch * 0.25m + (100 - risk) * 0.20m, 1),
                FinalRank = ++rankCounter, IntegrityStatus = integ, RecommendationStatus = Recommend(sc.Overall),
                GeneratedAt = submittedAt.AddHours(1), CreatedAt = submittedAt.AddHours(1),
            });

            progress.Add(new CandidateProgressSnapshot { Id = Guid.NewGuid(), CandidateProfileId = app.CandidateProfileId, AttemptId = attemptId, OverallScore = sc.Overall, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft, RecordedAt = submittedAt, CreatedAt = startedAt });
        }

        // ── Practice attempts + progress series ─────────────────────────────────
        var practiceAssessments = await db.Assessments
            .Where(a => a.CompanyId == PlatformCompanyId && a.Status == AssessmentStatus.Published)
            .Include(a => a.Sections).ThenInclude(s => s.AssessmentQuestions).ThenInclude(aq => aq.Question).ThenInclude(q => q.Options)
            .ToListAsync();
        var candidateIds = await db.CandidateProfiles.Select(c => c.Id).ToListAsync();

        if (practiceAssessments.Any() && candidateIds.Any())
        {
            var shuffled = candidateIds.OrderBy(_ => rng.Next()).ToList();
            var trendCands = shuffled.Take(12).ToList();                 // 4-6 dated attempts → progress trend
            var singleCands = shuffled.Skip(12).Take(15).ToList();        // exactly one submitted
            var inProgressCands = shuffled.Skip(27).Take(6).ToList();     // one in-progress (no result)

            for (int ci = 0; ci < trendCands.Count; ci++)
            {
                var cid = trendCands[ci];
                int runs = rng.Next(4, 7);
                int trendKind = ci % 4; // 0 improving · 1 declining · 2 flat · 3 mixed
                var pa = practiceAssessments[rng.Next(practiceAssessments.Count)];
                var psections = pa.Sections.OrderBy(s => s.OrderIndex).ToList();
                for (int r = 0; r < runs; r++)
                {
                    int baseTarget = trendKind switch
                    {
                        0 => 45 + r * 9,
                        1 => 88 - r * 8,
                        2 => 70 + rng.Next(-4, 5),
                        _ => 60 + (r % 2 == 0 ? rng.Next(8, 18) : -rng.Next(8, 18)),
                    };
                    var sc = BuildScores(psections, Math.Clamp(baseTarget, 20, 98), 0, 0, rng);
                    var pStart = now.AddDays(-((runs - r) * 18 + rng.Next(0, 6)));
                    AddPracticeAttempt(attempts, results, sectionResults, progress, Guid.NewGuid(), pa, cid, sc, pStart);
                }
            }

            foreach (var cid in singleCands)
            {
                var pa = practiceAssessments[rng.Next(practiceAssessments.Count)];
                var sc = BuildScores(pa.Sections.OrderBy(s => s.OrderIndex).ToList(), rng.Next(45, 92), 0, 0, rng);
                AddPracticeAttempt(attempts, results, sectionResults, progress, Guid.NewGuid(), pa, cid, sc, now.AddDays(-rng.Next(1, 40)));
            }

            foreach (var cid in inProgressCands)
            {
                var pa = practiceAssessments[rng.Next(practiceAssessments.Count)];
                var pStart = now.AddDays(-rng.Next(0, 5));
                attempts.Add(new AssessmentAttempt
                {
                    Id = Guid.NewGuid(), AssessmentId = pa.Id, CampaignId = null, JobApplicationId = null, CandidateProfileId = cid,
                    Mode = AttemptMode.Practice, Status = AttemptStatus.InProgress, StartedAt = pStart, SubmittedAt = null,
                    ExpiresAt = pStart.AddMinutes(pa.DurationMinutes), TotalScore = 0, TechnicalScore = 0, SoftSkillsScore = 0,
                    Percentage = 0, PassedThreshold = false, IntegrityStatus = IntegrityStatus.Clean, CreatedAt = pStart,
                });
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

        // ── Readiness + skill gaps (from completed attempts; empty for the rest) ─
        var sectionType = new Dictionary<Guid, SectionType>();
        foreach (var l in links) foreach (var s in l.Assessment.Sections) sectionType[s.Id] = s.Type;
        foreach (var pa in practiceAssessments) foreach (var s in pa.Sections) sectionType[s.Id] = s.Type;
        var srByAttempt = sectionResults.GroupBy(sr => sr.AttemptId).ToDictionary(g => g.Key, g => g.ToList());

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
            ("Behavioral Judgment", "Review workplace ethics and decision scenarios."),
        };

        var completed = attempts.Where(a => a.Status is AttemptStatus.Submitted or AttemptStatus.AutoSubmitted).ToList();
        foreach (var grp in completed.GroupBy(a => a.CandidateProfileId))
        {
            var atts = grp.ToList();
            var pcts = atts.Select(a => (double)a.Percentage).ToList();
            decimal avg = (decimal)pcts.Average();

            var techPcts = new List<decimal>(); var softPcts = new List<decimal>();
            foreach (var a in atts)
                if (srByAttempt.TryGetValue(a.Id, out var srs))
                    foreach (var sr in srs)
                        if (sectionType.TryGetValue(sr.AssessmentSectionId, out var t))
                        {
                            if (t is SectionType.Technical or SectionType.Coding) techPcts.Add(sr.Percentage);
                            else if (t is SectionType.SoftSkills or SectionType.Behavioral) softPcts.Add(sr.Percentage);
                        }
            decimal techReady = techPcts.Count > 0 ? Math.Round(techPcts.Average(), 1) : 0m;
            decimal softReady = softPcts.Count > 0 ? Math.Round(softPcts.Average(), 1) : 0m;
            double std = pcts.Count < 2 ? 0 : Math.Sqrt(pcts.Select(p => Math.Pow(p - pcts.Average(), 2)).Average());
            decimal consistency = Math.Round(Math.Max(0, 100 - (decimal)std), 1);
            decimal completion = Math.Clamp(Math.Round(avg + rng.Next(-5, 12), 1), 0m, 100m);
            decimal overallReady = Math.Round(techReady * 0.4m + softReady * 0.25m + consistency * 0.15m + completion * 0.2m, 1);

            readiness.Add(new CandidateReadinessScore
            {
                Id = Guid.NewGuid(), CandidateProfileId = grp.Key, TargetRole = "Software Engineer",
                OverallReadinessPercentage = overallReady, TechnicalReadiness = techReady, SoftSkillsReadiness = softReady,
                ConsistencyScore = consistency, CompletionScore = completion, LastCalculatedAt = now, CreatedAt = now,
            });

            int gapCount = rng.Next(3, 6);
            foreach (var (skill, tip) in gapPool.OrderBy(_ => rng.Next()).Take(gapCount))
            {
                decimal current = Math.Clamp(avg + rng.Next(-22, 8), 8m, 95m);
                decimal target = Math.Min(100m, current + rng.Next(10, 35));
                decimal diff = target - current;
                var level = diff >= 25 ? GapLevel.High : diff >= 14 ? GapLevel.Medium : GapLevel.Low;
                skillGaps.Add(new CandidateSkillGap { Id = Guid.NewGuid(), CandidateProfileId = grp.Key, SkillName = skill, CurrentScore = Math.Round(current, 1), TargetScore = Math.Round(target, 1), GapLevel = level, RecommendationText = tip, CreatedAt = now });
            }
        }
        await db.CandidateReadinessScores.AddRangeAsync(readiness); await db.SaveChangesAsync();
        await db.CandidateSkillGaps.AddRangeAsync(skillGaps); await db.SaveChangesAsync();

        // ── Notifications — every type, mix read/unread, recent/older ───────────
        var notifications = new List<Notification>();
        var desiredCreated = new Dictionary<Guid, DateTime>();
        void AddNotif(Guid userId, string title, string msg, NotificationType type, Guid? related, bool read, int daysAgo)
        {
            var n = new Notification { Id = Guid.NewGuid(), UserId = userId, Title = title, Message = msg, Type = type, RelatedEntityId = related, IsRead = read, CreatedAt = now.AddDays(-daysAgo) };
            notifications.Add(n);
            desiredCreated[n.Id] = now.AddDays(-daysAgo);
        }

        var candInfo = await db.CandidateProfiles.Select(c => new { c.Id, c.UserId }).ToListAsync();
        var submittedByCand = completed.Where(a => a.JobApplicationId != null).GroupBy(a => a.CandidateProfileId).ToDictionary(g => g.Key, g => g.First());
        int nIdx = 0;
        foreach (var cm in candInfo)
        {
            AddNotif(cm.UserId, "New Job Matches", "We found new jobs matching your profile.", NotificationType.GeneralAnnouncement, null, nIdx % 2 == 0, rng.Next(1, 25));
            if (nIdx % 3 == 0) AddNotif(cm.UserId, "Application Received", "Your application has been submitted successfully.", NotificationType.ApplicationSubmitted, null, true, rng.Next(10, 40));
            if (nIdx % 4 == 0) AddNotif(cm.UserId, "Assessment Invitation", "You have been invited to take an assessment.", NotificationType.AssessmentInvitation, null, nIdx % 2 == 0, rng.Next(2, 15));
            if (nIdx % 5 == 0) AddNotif(cm.UserId, "Assessment Reminder", "Reminder: your assessment is still pending.", NotificationType.AssessmentReminder, null, false, rng.Next(1, 4));
            if (nIdx % 6 == 0) AddNotif(cm.UserId, "Application Update", "Your application status has changed.", NotificationType.ApplicationStatusChanged, null, nIdx % 2 == 0, rng.Next(1, 20));
            if (submittedByCand.TryGetValue(cm.Id, out var at)) AddNotif(cm.UserId, "Result Ready", "Your assessment result is ready to view.", NotificationType.AssessmentResultReady, at.Id, rng.Next(2) == 0, rng.Next(1, 10));
            nIdx++;
        }

        var hrUsers = await db.HRProfiles.Where(h => h.CompanyId != PlatformCompanyId).Select(h => h.UserId).ToListAsync();
        int hIdx = 0;
        foreach (var hu in hrUsers)
        {
            AddNotif(hu, "New Applications", "Several candidates applied to your campaigns this week.", NotificationType.ApplicationSubmitted, null, false, rng.Next(1, 3));
            AddNotif(hu, "Behavioral Flag Raised", "An attempt in your campaign was flagged for review.", NotificationType.BehavioralFlagRaised, null, hIdx % 2 == 0, rng.Next(1, 7));
            AddNotif(hu, "Campaign Published", "Your hiring campaign is now live.", NotificationType.CampaignPublished, null, true, rng.Next(5, 20));
            AddNotif(hu, "Platform Update", "New analytics features are available in your dashboard.", NotificationType.GeneralAnnouncement, null, hIdx % 2 == 1, rng.Next(2, 12));
            hIdx++;
        }

        await db.Notifications.AddRangeAsync(notifications);
        await db.SaveChangesAsync(); // audit override stamps CreatedAt = now on insert
        // Second pass restores the intended (backdated) CreatedAt so "recent/older" ordering is realistic.
        foreach (var n in notifications)
            if (desiredCreated.TryGetValue(n.Id, out var dt)) n.CreatedAt = dt;
        await db.SaveChangesAsync();

        Console.WriteLine($"[DataSeeder] Exam+insights done — {attempts.Count} attempts, {results.Count} results, {sectionResults.Count} section results, {behaviorEvents.Count} behavior events, {flags.Count} flags, {rankings.Count} rankings, {progress.Count} progress, {readiness.Count} readiness, {skillGaps.Count} skill gaps, {notifications.Count} notifications.");
    }

    /// <summary>
    /// Builds a set of answers + section results whose weighted aggregates exactly match
    /// the ScoringService model: overall = Σ(sectionPct × weight/totalWeight); technical =
    /// the same sum over Technical|Coding sections; soft = over SoftSkills|Behavioral.
    /// General contributes to overall only. Guarantees internally-consistent data.
    /// </summary>
    private static AttemptScore BuildScores(List<AssessmentSection> sections, int targetPct, int techBias, int softBias, Random rng)
    {
        var res = new AttemptScore();
        decimal totalWeight = sections.Sum(s => s.WeightPercentage);
        foreach (var s in sections.OrderBy(s => s.OrderIndex))
        {
            var aqs = s.AssessmentQuestions.OrderBy(a => a.OrderIndex).ToList();
            if (aqs.Count == 0) continue;

            int bias = (s.Type is SectionType.Technical or SectionType.Coding) ? techBias
                     : (s.Type is SectionType.SoftSkills or SectionType.Behavioral) ? softBias : 0;
            int sTarget = Math.Clamp(targetPct + bias + rng.Next(-8, 9), 5, 100);
            int correct = Math.Clamp((int)Math.Round(aqs.Count * sTarget / 100.0), 0, aqs.Count);

            decimal sScore = 0, sMax = 0;
            for (int i = 0; i < aqs.Count; i++)
            {
                var q = aqs[i].Question;
                decimal pts = aqs[i].ScorePointsOverride ?? q.ScorePoints;
                sMax += pts;
                bool isCorrect = i < correct;
                var opt = isCorrect
                    ? q.Options.FirstOrDefault(o => o.IsCorrect)
                    : (q.Options.FirstOrDefault(o => !o.IsCorrect) ?? q.Options.FirstOrDefault());
                if (opt == null) continue;
                decimal awarded = isCorrect ? pts : 0m;
                sScore += awarded;
                res.Answers.Add((q.Id, opt.Id, isCorrect, awarded));
            }

            decimal sPct = sMax == 0 ? 0m : Math.Round(100m * sScore / sMax, 2);
            res.Sections.Add((s.Id, s.Type, sScore, sMax, sPct));
            res.TotalScore += sScore;
            decimal wt = totalWeight == 0 ? 0m : s.WeightPercentage / totalWeight;
            res.Overall += sPct * wt;
            if (s.Type is SectionType.Technical or SectionType.Coding) res.Technical += sPct * wt;
            else if (s.Type is SectionType.SoftSkills or SectionType.Behavioral) res.Soft += sPct * wt;
        }
        res.Overall = Math.Round(res.Overall, 2);
        res.Technical = Math.Round(res.Technical, 2);
        res.Soft = Math.Round(res.Soft, 2);
        return res;
    }

    private static void AddPracticeAttempt(
        List<AssessmentAttempt> attempts, List<AssessmentResult> results, List<AssessmentSectionResult> sectionResults, List<CandidateProgressSnapshot> progress,
        Guid pid, Assessment pa, Guid cid, AttemptScore sc, DateTime pStart)
    {
        var submittedAt = pStart.AddMinutes(pa.DurationMinutes * 0.6);
        attempts.Add(new AssessmentAttempt
        {
            Id = pid, AssessmentId = pa.Id, CampaignId = null, JobApplicationId = null, CandidateProfileId = cid,
            Mode = AttemptMode.Practice, Status = AttemptStatus.Submitted, StartedAt = pStart, SubmittedAt = submittedAt,
            ExpiresAt = pStart.AddMinutes(pa.DurationMinutes), TotalScore = sc.TotalScore, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft,
            Percentage = sc.Overall, PassedThreshold = sc.Overall >= 60, IntegrityStatus = IntegrityStatus.Clean, CreatedAt = pStart,
        });
        results.Add(new AssessmentResult { Id = Guid.NewGuid(), AttemptId = pid, OverallScore = sc.Overall, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft, PassedThreshold = sc.Overall >= 60, RecommendationStatus = Recommend(sc.Overall), CreatedAt = submittedAt });
        foreach (var s in sc.Sections)
            sectionResults.Add(new AssessmentSectionResult { Id = Guid.NewGuid(), AttemptId = pid, AssessmentSectionId = s.SectionId, Score = s.Score, MaxScore = s.MaxScore, Percentage = s.Pct, CreatedAt = pStart });
        progress.Add(new CandidateProgressSnapshot { Id = Guid.NewGuid(), CandidateProfileId = cid, AttemptId = pid, OverallScore = sc.Overall, TechnicalScore = sc.Technical, SoftSkillsScore = sc.Soft, RecordedAt = submittedAt, CreatedAt = pStart });
    }

    private static RecommendationStatus Recommend(decimal pct) => pct switch
    {
        >= 80 => RecommendationStatus.StrongFit,
        >= 65 => RecommendationStatus.GoodFit,
        >= 50 => RecommendationStatus.ReviewNeeded,
        _ => RecommendationStatus.NotRecommended,
    };

    private sealed class AttemptScore
    {
        public List<(Guid QuestionId, Guid OptionId, bool Correct, decimal Awarded)> Answers { get; } = new();
        public List<(Guid SectionId, SectionType Type, decimal Score, decimal MaxScore, decimal Pct)> Sections { get; } = new();
        public decimal Overall { get; set; }
        public decimal Technical { get; set; }
        public decimal Soft { get; set; }
        public decimal TotalScore { get; set; }
    }

    // ════════════════════════════════════════════════════════════════════════
    //  Helpers
    // ════════════════════════════════════════════════════════════════════════

    /// <summary>Builds an assessment from explicit (name, type, weight, qCount) section specs.</summary>
    private static Assessment BuildAssessment(
        string name, string desc, Guid companyId, Guid hrId, int duration,
        AssessmentDifficulty difficulty, AssessmentStatus status, bool reusable, DateTime now,
        params (string Name, SectionType Type, int Weight, int QCount)[] sectionSpecs)
    {
        var sections = new List<AssessmentSection>();
        for (int i = 0; i < sectionSpecs.Length; i++)
        {
            var spec = sectionSpecs[i];
            var sec = new AssessmentSection
            {
                Id = Guid.NewGuid(), Name = spec.Name, Type = spec.Type, WeightPercentage = spec.Weight,
                Difficulty = difficulty, OrderIndex = i, CreatedAt = now,
            };
            AddMCQs(sec, spec.Type, difficulty, spec.QCount, now);
            sections.Add(sec);
        }
        return new Assessment
        {
            Id = Guid.NewGuid(), CompanyId = companyId, CreatedByHRId = hrId, Name = name, Description = desc,
            Instructions = "Answer all questions. You can flag questions for review before submitting.",
            DurationMinutes = duration, Difficulty = difficulty, Status = status, IsReusable = reusable,
            CreatedAt = now, Sections = sections,
        };
    }

    private static void AddMCQs(AssessmentSection section, SectionType type, AssessmentDifficulty difficulty, int count, DateTime now)
    {
        var bank = QuestionBanks[type];
        int points = difficulty switch { AssessmentDifficulty.Hard => 15, AssessmentDifficulty.Easy => 5, _ => 10 };
        var category = type switch
        {
            SectionType.SoftSkills => QuestionCategory.SoftSkills,
            SectionType.Behavioral => QuestionCategory.Behavioral,
            SectionType.General => QuestionCategory.General,
            _ => QuestionCategory.Technical, // Technical + Coding
        };
        for (int i = 0; i < count; i++)
        {
            var (text, opts) = bank[i % bank.Length];
            var q = new Question
            {
                Id = Guid.NewGuid(), Text = text, Type = QuestionType.SingleChoice, Difficulty = difficulty,
                ScorePoints = points, Category = category, CreatedAt = now,
                Options = opts.Select((o, idx) => new QuestionOption { Id = Guid.NewGuid(), Text = o.Text, IsCorrect = o.Correct, OrderIndex = idx, CreatedAt = now }).ToList(),
            };
            section.AssessmentQuestions.Add(new AssessmentQuestion { Id = Guid.NewGuid(), QuestionId = q.Id, OrderIndex = i, CreatedAt = now, Question = q });
        }
    }

    private static HiringCampaign BuildCampaign(
        string title, string dept, EmploymentType empType, WorkMode workMode, string location, Guid companyId, Guid hrId,
        decimal salMin, decimal salMax, int positions, string edu, string description,
        string[] requiredSkills, string[] preferredSkills, DateTime applicationDeadline, CampaignStatus status, DateTime now)
    {
        return new HiringCampaign
        {
            Id = Guid.NewGuid(), CompanyId = companyId, CreatedByHRId = hrId, Title = title, Department = dept, EmploymentType = empType, WorkMode = workMode,
            Location = location, SalaryMin = salMin, SalaryMax = salMax, Description = description,
            Responsibilities = $"- Lead {dept.ToLower()} initiatives\n- Collaborate with cross-functional teams\n- Participate in code/design reviews",
            Benefits = "Health insurance, flexible hours, annual bonus, remote-friendly culture",
            RequiredExperienceYears = 2, EducationLevel = edu, ApplicationDeadline = applicationDeadline, NumberOfPositions = positions,
            RequireAssessment = true, EnableAutomaticFiltering = true, RequireCoverLetter = false, EnableBehavioralMonitoring = true,
            Status = status, CreatedAt = now,
            Skills = requiredSkills.Select(s => new CampaignSkill { Id = Guid.NewGuid(), SkillName = s, IsRequired = true, CreatedAt = now })
                         .Concat(preferredSkills.Select(s => new CampaignSkill { Id = Guid.NewGuid(), SkillName = s, IsRequired = false, CreatedAt = now })).ToList(),
        };
    }

    // ── Question banks keyed by business section type ───────────────────────────
    private static readonly Dictionary<SectionType, (string Text, (string Text, bool Correct)[] Options)[]> QuestionBanks = new()
    {
        [SectionType.Technical] = new (string, (string, bool)[])[]
        {
            ("Which of the following is a principle of SOLID design?", new[] { ("Single Responsibility Principle", true), ("Multiple Inheritance Principle", false), ("Synchronous Operation Principle", false), ("Static Linking Principle", false) }),
            ("What does REST stand for?", new[] { ("Representational State Transfer", true), ("Remote Execution Service Technology", false), ("Reactive Event Streaming Transport", false), ("Resource Endpoint Standard Template", false) }),
            ("What is the primary purpose of a database index?", new[] { ("Speed up data retrieval", true), ("Enforce referential integrity", false), ("Encrypt stored data", false), ("Compress table rows", false) }),
            ("Which HTTP status code indicates a resource was created?", new[] { ("201 Created", true), ("200 OK", false), ("204 No Content", false), ("301 Moved Permanently", false) }),
            ("What does CI/CD stand for?", new[] { ("Continuous Integration / Continuous Delivery", true), ("Code Inspection / Code Deployment", false), ("Central Infrastructure / Container Deployment", false), ("Cloud Integration / Cloud Distribution", false) }),
            ("In OOP, 'encapsulation' primarily refers to?", new[] { ("Hiding internal state behind a public interface", true), ("Allowing multiple inheritance", false), ("Running code concurrently", false), ("Compiling to machine code", false) }),
        },
        [SectionType.Coding] = new (string, (string, bool)[])[]
        {
            ("Which data structure uses LIFO ordering?", new[] { ("Stack", true), ("Queue", false), ("Hash Map", false), ("Linked List", false) }),
            ("What is the time complexity of binary search?", new[] { ("O(log n)", true), ("O(n)", false), ("O(n²)", false), ("O(1)", false) }),
            ("Which sorting algorithm has O(n log n) average time complexity?", new[] { ("Merge sort", true), ("Bubble sort", false), ("Insertion sort", false), ("Selection sort", false) }),
            ("What is the average lookup time of a hash map?", new[] { ("O(1)", true), ("O(log n)", false), ("O(n)", false), ("O(n log n)", false) }),
            ("Which of these is NOT a JavaScript array method?", new[] { ("append()", true), ("map()", false), ("filter()", false), ("reduce()", false) }),
            ("What is the worst-case time complexity of quicksort?", new[] { ("O(n²)", true), ("O(n log n)", false), ("O(log n)", false), ("O(n)", false) }),
        },
        [SectionType.SoftSkills] = new (string, (string, bool)[])[]
        {
            ("A teammate disagrees with your design during review. Best first response?", new[] { ("Ask questions to understand their concern", true), ("Defend your design firmly", false), ("Escalate to the manager immediately", false), ("Ignore the comment and merge", false) }),
            ("You realize you will miss a deadline. What should you do first?", new[] { ("Proactively communicate with stakeholders", true), ("Wait until the deadline passes", false), ("Quietly work overtime and hope", false), ("Blame a dependency", false) }),
            ("A stakeholder gives vague requirements. Best approach?", new[] { ("Clarify with specific questions before building", true), ("Build what you assume they meant", false), ("Refuse to start", false), ("Pick the easiest interpretation", false) }),
            ("During a heated discussion, the best communication tactic is to?", new[] { ("Listen actively and acknowledge other views", true), ("Talk louder to make your point", false), ("Leave the meeting", false), ("Repeat your position unchanged", false) }),
            ("A junior asks for help while you're busy. Ideal response?", new[] { ("Acknowledge and schedule a specific time to help", true), ("Ignore the request", false), ("Tell them to figure it out alone", false), ("Do their task for them", false) }),
            ("When receiving critical feedback, you should?", new[] { ("Thank them and ask for concrete examples", true), ("Argue that the feedback is wrong", false), ("Take it personally and disengage", false), ("Promise to change but do nothing", false) }),
        },
        [SectionType.Behavioral] = new (string, (string, bool)[])[]
        {
            ("You notice a colleague bypassing a security rule. You should?", new[] { ("Raise it through the proper channel", true), ("Ignore it to avoid conflict", false), ("Do the same to keep up", false), ("Post about it publicly", false) }),
            ("You are given credit for someone else's work. You should?", new[] { ("Correct the record and credit them", true), ("Accept the credit silently", false), ("Wait to see if anyone notices", false), ("Share only if asked", false) }),
            ("Under pressure to ship untested code, you should?", new[] { ("Flag the risk and propose a safe plan", true), ("Ship it and stay quiet", false), ("Refuse without explanation", false), ("Delete the tests to pass CI", false) }),
            ("A customer is upset about a bug. Best behavior?", new[] { ("Empathize, take ownership, and follow up", true), ("Blame another team", false), ("Tell them it's not your problem", false), ("Close the ticket without reply", false) }),
            ("You made a mistake that affected the team. You should?", new[] { ("Own it promptly and help fix it", true), ("Hide it and hope nobody notices", false), ("Blame the tooling", false), ("Wait for someone else to fix it", false) }),
            ("Asked to do something against company policy, you should?", new[] { ("Decline and escalate appropriately", true), ("Comply to avoid trouble", false), ("Do it but document nothing", false), ("Quit immediately", false) }),
        },
        [SectionType.General] = new (string, (string, bool)[])[]
        {
            ("Which of these best describes effective time management?", new[] { ("Prioritizing high-impact tasks first", true), ("Doing the easiest tasks first", false), ("Multitasking everything at once", false), ("Working without any plan", false) }),
            ("A good professional email should be?", new[] { ("Clear, concise, and respectful", true), ("Long and highly detailed", false), ("Informal with slang", false), ("Sent without a subject line", false) }),
            ("Continuous learning in tech matters because?", new[] { ("Technology evolves rapidly", true), ("It is required by law", false), ("It guarantees a promotion", false), ("It replaces teamwork", false) }),
        },
    };
}
