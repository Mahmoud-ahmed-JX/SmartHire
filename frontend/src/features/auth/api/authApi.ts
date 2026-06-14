/**
 * authApi.ts — All auth calls mapped to exact backend DTOs.
 *
 * Backend returns: ApiResponse<AuthResponseDto> where AuthResponseDto =
 *   { accessToken, refreshToken, expiresAt, role, userId, fullName, email }
 *
 * The frontend AuthContext needs: LoginResponse = { accessToken, refreshToken, user: AuthUser }
 * This file maps between them.
 */
import { api } from "../../../services/api";
import { ENDPOINTS } from "../../../services/endpoints";
import type {
  LoginRequest, LoginResponse, AuthResponseDto,
  RegisterCandidateRequest, RegisterCompanyRequest,
  ForgotPasswordRequest, ResetPasswordRequest, ChangePasswordRequest,
  AuthUser,
} from "../../../types";

/** Map backend AuthResponseDto → frontend LoginResponse */
function mapAuthResponse(dto: AuthResponseDto): LoginResponse {
  const user: AuthUser = {
    id: dto.userId,
    fullName: dto.fullName,
    email: dto.email,
    role: dto.role as AuthUser["role"],
    // candidateProfileId / companyId / hrProfileId come from JWT claims.
    // They are not in the response body — they must be decoded from the JWT.
  };
  // Decode JWT claims to extract profile IDs
  try {
    const payload = JSON.parse(atob(dto.accessToken.split(".")[1]));
    if (payload.candidateProfileId) user.candidateProfileId = payload.candidateProfileId;
    if (payload.companyId)          user.companyId = payload.companyId;
    if (payload.hrProfileId)        user.hrProfileId = payload.hrProfileId;
  } catch {
    // JWT decode failed — profile IDs will be undefined (non-critical)
  }
  return { accessToken: dto.accessToken, refreshToken: dto.refreshToken, user };
}

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const dto = await api.post<AuthResponseDto>(ENDPOINTS.AUTH.LOGIN, data);
  return mapAuthResponse(dto);
}

export async function googleLogin(data: {
  idToken: string;
  role?: string | null;
  companyName?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  description?: string;
}): Promise<LoginResponse> {
  const dto = await api.post<AuthResponseDto>(ENDPOINTS.AUTH.GOOGLE, data);
  return mapAuthResponse(dto);
}

export async function registerCandidate(data: RegisterCandidateRequest, cvFile?: File | null): Promise<LoginResponse> {
  const fd = new FormData();
  fd.append("fullName", data.fullName);
  fd.append("email", data.email);
  fd.append("password", data.password);
  fd.append("confirmPassword", data.confirmPassword);
  if (data.skillLevel) fd.append("skillLevel", data.skillLevel);
  if (data.githubUrl)  fd.append("gitHubUrl", data.githubUrl);
  if (data.portfolioUrl) fd.append("portfolioUrl", data.portfolioUrl);
  if (data.skills?.length) data.skills.forEach(s => fd.append("skills", s));
  if (cvFile) fd.append("cvFile", cvFile);
  const dto = await api.upload<AuthResponseDto>(ENDPOINTS.AUTH.REGISTER_CANDIDATE, fd);
  return mapAuthResponse(dto);
}

export async function registerCompany(data: RegisterCompanyRequest, logoFile?: File | null): Promise<LoginResponse> {
  const fd = new FormData();
  fd.append("fullName", data.fullName);
  fd.append("email", data.email);
  fd.append("password", data.password);
  fd.append("confirmPassword", data.confirmPassword);
  fd.append("companyName", data.companyName);
  fd.append("industry", data.industry);
  fd.append("companySize", data.companySize);
  if (data.website)     fd.append("website", data.website);
  if (data.description) fd.append("description", data.description);
  if (logoFile) fd.append("logoFile", logoFile);
  const dto = await api.upload<AuthResponseDto>(ENDPOINTS.AUTH.REGISTER_COMPANY, fd);
  return mapAuthResponse(dto);
}

export async function forgotPassword(data: ForgotPasswordRequest): Promise<void> {
  await api.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, data);
}

export async function resetPassword(data: ResetPasswordRequest): Promise<void> {
  await api.post(ENDPOINTS.AUTH.RESET_PASSWORD, data);
}

export async function changePassword(data: ChangePasswordRequest): Promise<void> {
  await api.post(ENDPOINTS.AUTH.CHANGE_PASSWORD, data);
}

export async function logoutApi(): Promise<void> {
  try {
    const refreshToken = localStorage.getItem("smarthire_refresh_token");
    if (refreshToken) await api.post(ENDPOINTS.AUTH.LOGOUT, { refreshToken });
  } catch { /* best-effort */ }
}
