using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using SmartHire.Application.Abstractions;
using SmartHire.Application.Abstractions.IServices;
using SmartHire.Application.Common.Exceptions;
using SmartHire.Application.Common.Settings;
using SmartHire.Application.Dtos.Auth;
using SmartHire.Domain.Entities.Candidate;
using SmartHire.Domain.Entities.Companies;
using SmartHire.Domain.Entities.Files;
using SmartHire.Domain.Entities.Identity;
using SmartHire.Domain.Enums;



namespace SmartHire.Application.Services.Auth
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _um;
        private readonly IUnitOfWork _uow;
        private readonly IJwtTokenService _jwt;
        private readonly IFileStorageService _files;
        private readonly IConfiguration _config;

        private readonly JwtSettings _jwtSettings;
        public AuthService(
            UserManager<ApplicationUser> um,
            IUnitOfWork uow,
            IJwtTokenService jwt,
            IFileStorageService files,
            IOptions<JwtSettings> jwtOpts,
            IConfiguration config)
        {
            _um = um;
            _uow = uow;
            _jwt = jwt;
            _files = files;
            _config = config;

            _jwtSettings = jwtOpts.Value;
        }

        // nn Register Candidate nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
        public async Task<AuthResponseDto> RegisterCandidateAsync(
        RegisterCandidateDto dto, IFormFile? cvFile)
        {
            if (await _um.FindByEmailAsync(dto.Email) is not null)
                throw new ConflictException("Email already registered.");
            if (dto.Password != dto.ConfirmPassword)
                throw new AppValidationException("Passwords do not match.");
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FullName = dto.FullName,
                EmailConfirmed = true
            };
            var result = await _um.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new AppValidationException(result.Errors.Select(e => e.Description));
            await _um.AddToRoleAsync(user, "Candidate");
            var profile = new CandidateProfile
            {
                UserId = user.Id,
                FirstName = dto.FullName.Split(' ')[0],
                LastName = string.Join(' ', dto.FullName.Split(' ').Skip(1)),
                SkillLevel = dto.SkillLevel,
                GitHubUrl = dto.GitHubUrl,
                PortfolioUrl = dto.PortfolioUrl
            };
            await _uow.Candidates.AddAsync(profile);
            // Skills
            if (dto.Skills?.Count > 0)
                foreach (var s in dto.Skills)
                    await _uow.CandidateSkills.AddAsync(new CandidateSkill
                    { CandidateProfileId = profile.Id, SkillName = s.Trim() });
            // CV upload
            if (cvFile is not null)
            {
                var saved = await _files.SaveAsync(cvFile,
                FileOwnerType.CandidateCV, user.Id);
                var sf = new StoredFile
                {
                    Id = saved.FileId,
                    OriginalFileName = cvFile.FileName,
                    StoredFileName = saved.StoredFileName,
                    FilePath = saved.FilePath,
                    ContentType = saved.ContentType,
                    SizeInBytes = saved.SizeInBytes,
                    UploadedByUserId = user.Id,
                    OwnerType = FileOwnerType.CandidateCV
                };
                await _uow.StoredFiles.AddAsync(sf);
                await _uow.CandidateDocs.AddAsync(new CandidateDocument
                {
                    CandidateProfileId = profile.Id,
                    StoredFileId = sf.Id,
                    DocumentType = DocumentType.CV,
                    IsDefault = true,
                    UploadedAt = DateTime.UtcNow
                });
            }
            await _uow.SaveChangesAsync();
            return await BuildAuthResponseAsync(user, "Candidate", profile.Id, null, null);
        }
        // nn Register Company / HR nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
        public async Task<AuthResponseDto> RegisterCompanyAsync(
        RegisterCompanyDto dto, IFormFile? logoFile)
        {
            if (await _um.FindByEmailAsync(dto.Email) is not null)
                throw new ConflictException("Email already registered.");
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FullName = dto.FullName,
                EmailConfirmed = true
            };
            var result = await _um.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new AppValidationException(result.Errors.Select(e => e.Description));
            await _um.AddToRoleAsync(user, "HR");
            var company = new Company
            {
                Name = dto.CompanyName,
                Industry = dto.Industry,
                CompanySize = dto.CompanySize,
                Website = dto.Website,
                Description = dto.Description
            };
            await _uow.Companies.AddAsync(company);
            // Logo
            if (logoFile is not null)
            {
                var saved = await _files.SaveAsync(logoFile, FileOwnerType.CompanyLogo, user.Id);
                var sf = new StoredFile
                {
                    Id = saved.FileId,
                    OriginalFileName = logoFile.FileName,
                    StoredFileName = saved.StoredFileName,
                    FilePath = saved.FilePath,
                    ContentType = saved.ContentType,
                    SizeInBytes = saved.SizeInBytes,
                    UploadedByUserId = user.Id,
                    OwnerType = FileOwnerType.CompanyLogo
                };
                await _uow.StoredFiles.AddAsync(sf);
                company.LogoFileId = sf.Id;
            }
            var hr = new HRProfile
            {
                UserId = user.Id,
                CompanyId = company.Id,
                FullName = dto.FullName
            };
            await _uow.HRProfiles.AddAsync(hr);
            await _uow.SaveChangesAsync();
            return await BuildAuthResponseAsync(user, "HR", null, company.Id, hr.Id);
        }
        // nn Login nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
        public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
        {
            var user = await _um.FindByEmailAsync(dto.Email)
                ?? throw new AppValidationException("Invalid email or password.");

            if (!await _um.CheckPasswordAsync(user, dto.Password))
                throw new AppValidationException("Invalid email or password.");

            if (!user.IsActive)
                throw new AppValidationException("Account is disabled.");

            var roles = await _um.GetRolesAsync(user);
            var role = roles.First();

            var (candidateId, companyId, hrId) =
                await ResolveProfileClaimsAsync(user, role);

            return await BuildAuthResponseAsync(user, role, candidateId, companyId, hrId);
        }
        // nn Refresh nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
        public async Task<AuthResponseDto> RefreshTokenAsync(string rawRefreshToken)
        {
            var hash = _jwt.HashToken(rawRefreshToken);

            var token = await _uow.RefreshTokens.Query()
                .Include(t => t.User)
                .SingleOrDefaultAsync(t => t.TokenHash == hash)
                ?? throw new AppValidationException("Invalid refresh token.");

            if (!token.IsActive)
                throw new AppValidationException("Refresh token has expired or been revoked.");

            // Rotate — revoke old token
            token.RevokedAt = DateTime.UtcNow;

            var user = token.User;
            var roles = await _um.GetRolesAsync(user);
            var role = roles.First();

            var (candidateId, companyId, hrId) =
                await ResolveProfileClaimsAsync(user, role);

            var newRaw = _jwt.GenerateRefreshToken();
            return await BuildAuthResponseAsync(
                user, role, candidateId, companyId, hrId, newRaw);
        }
        // nn Forgot / Reset Password nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
        public async Task<string?> ForgotPasswordAsync(ForgotPasswordDto dto)
        {
            var user = await _um.FindByEmailAsync(dto.Email);
            if (user is null) return null;

            var token = await _um.GeneratePasswordResetTokenAsync(user);

            var returnToken = bool.TryParse(
                _config["Auth:ReturnResetTokenInResponse"], out var v) && v;
            return returnToken ? token : null;
        }
        public async Task ResetPasswordAsync(ResetPasswordDto dto)
        {
            var user = await _um.FindByEmailAsync(dto.Email)
            ?? throw new NotFoundException("User", dto.Email);
            if (dto.NewPassword != dto.ConfirmPassword)
                throw new AppValidationException("Passwords do not match.");
            var result = await _um.ResetPasswordAsync(user, dto.Token, dto.NewPassword);
            if (!result.Succeeded)
                throw new AppValidationException(result.Errors.Select(e => e.Description));
        }
        public async Task ChangePasswordAsync(Guid userId, ChangePasswordDto dto)
        {
            var user = await _um.FindByIdAsync(userId.ToString())
            ?? throw new NotFoundException("User", userId);
            if (dto.NewPassword != dto.ConfirmPassword)
                throw new AppValidationException("Passwords do not match.");
            var result = await _um.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword)
            ;
            if (!result.Succeeded)
                throw new AppValidationException(result.Errors.Select(e => e.Description));
        }
        public async Task LogoutAsync(string rawRefreshToken)
        {
            var hash = _jwt.HashToken(rawRefreshToken);
            var token = await _uow.RefreshTokens.Query(track: true)
            .SingleOrDefaultAsync(t => t.TokenHash == hash);
            if (token is null) return;
            token.RevokedAt = DateTime.UtcNow;
            await _uow.SaveChangesAsync();
        }
        // nn Private helper nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn
        //After register/login/refresh succeeds:
        //1. Create access token
        //2. Create refresh token
        //3. Store hashed refresh token in database
        //4. Revoke old refresh tokens
        //5. Return everything to the frontend
        private async Task<AuthResponseDto> BuildAuthResponseAsync(
        ApplicationUser user, string role,
        Guid? candidateId, Guid? companyId, Guid? hrId,
        string? providedRawRefresh = null)
        {
            var rawRefresh = providedRawRefresh ?? _jwt.GenerateRefreshToken();
            var refreshHash = _jwt.HashToken(rawRefresh);
            var refreshExpiry = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpiryDays);
            await _uow.RefreshTokens.Query(track: true) 
            .Where(t => t.UserId == user.Id && t.RevokedAt == null)
            .ExecuteUpdateAsync(s => s.SetProperty(t => t.RevokedAt, DateTime.UtcNow));
            var rt = new RefreshToken
            {
                UserId = user.Id,
                TokenHash = refreshHash,
                ExpiresAt = refreshExpiry
            };
            await _uow.RefreshTokens.AddAsync(rt);
            await _uow.SaveChangesAsync();
            var accessExpiry = DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenExpiryMinutes);
            var accessToken = _jwt.GenerateAccessToken(user, role, candidateId, companyId, hrId);
            return new AuthResponseDto(accessToken, rawRefresh,
            accessExpiry, role, user.Id, user.FullName, user.Email!);
        }
        // This function is used during token refresh to ensure we have the latest profile claims in case they changed since the last login.
        //
        
     private async Task<(Guid? candidateId, Guid? companyId, Guid? hrId)>
        ResolveProfileClaimsAsync(ApplicationUser user, string role)
        {
            if (role == "Candidate")
            {
                var cid = await _uow.Candidates.Query()
                    .Where(c => c.UserId == user.Id)
                    .Select(c => (Guid?)c.Id)
                    .FirstOrDefaultAsync();
                return (cid, null, null);
            }

            if (role == "HR")
            {
                var hr = await _uow.HRProfiles.Query()
                    .Where(h => h.UserId == user.Id)
                    .FirstOrDefaultAsync();
                return (null, hr?.CompanyId, hr?.Id);
            }

            
            // We embed companyId + hrProfileId so AssessmentService works unchanged.
            if (role == "Admin")
            {
                var hr = await _uow.HRProfiles.Query()
                    .Where(h => h.UserId == user.Id)
                    .FirstOrDefaultAsync();
                return (null, hr?.CompanyId, hr?.Id);
            }

            return (null, null, null);
        }
    }
}
