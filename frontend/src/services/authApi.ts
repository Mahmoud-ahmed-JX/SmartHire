/**
 * authApi.ts
 *
 * All auth endpoint calls + AuthResponseDto -> LoginResponse mapping.
 * Extracts candidateProfileId / hrProfileId / companyId from JWT claims.
 */

import { api } from "./api";
import { ENDPOINTS } from "./endpoints";
import type {
  AuthResponseDto,
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterCandidateRequest,
  RegisterCompanyRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UserRole,
} from "../types";

type GoogleCompanyPayload = {
  companyName?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  description?: string;
};

function parseJwt(token: string): Record<string, unknown> {
  try {
    const part = token.split(".")[1];
    if (!part) return {};
    const padded = part.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function pickClaim(claims: Record<string, unknown>, ...keys: string[]): string | undefined {
  for (const k of keys) {
    const v = claims[k];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return undefined;
}

export function mapAuthResponse(dto: AuthResponseDto): LoginResponse {
  const claims = parseJwt(dto.accessToken);
  const role = (dto.role as UserRole) ?? "Candidate";
  const user: AuthUser = {
    id: dto.userId,
    fullName: dto.fullName,
    email: dto.email,
    role,
    candidateProfileId: pickClaim(claims, "candidateProfileId", "CandidateProfileId"),
    hrProfileId: pickClaim(claims, "hrProfileId", "HrProfileId"),
    companyId: pickClaim(claims, "companyId", "CompanyId"),
  };
  return {
    accessToken: dto.accessToken,
    refreshToken: dto.refreshToken,
    user,
  };
}

export const authApi = {
  async login(req: LoginRequest): Promise<LoginResponse> {
    const dto = await api.post<AuthResponseDto>(ENDPOINTS.AUTH.LOGIN, req);
    return mapAuthResponse(dto);
  },

  async registerCandidate(req: RegisterCandidateRequest): Promise<LoginResponse> {
    const dto = await api.post<AuthResponseDto>(ENDPOINTS.AUTH.REGISTER_CANDIDATE, req);
    return mapAuthResponse(dto);
  },

  async registerCompany(req: RegisterCompanyRequest): Promise<LoginResponse> {
    const dto = await api.post<AuthResponseDto>(ENDPOINTS.AUTH.REGISTER_COMPANY, req);
    return mapAuthResponse(dto);
  },

  forgotPassword(req: ForgotPasswordRequest): Promise<void> {
    return api.post<void>(ENDPOINTS.AUTH.FORGOT_PASSWORD, req);
  },

  resetPassword(req: ResetPasswordRequest): Promise<void> {
    return api.post<void>(ENDPOINTS.AUTH.RESET_PASSWORD, req);
  },

  async googleLogin(
    idToken: string,
    role?: string,
    company?: GoogleCompanyPayload
  ): Promise<LoginResponse> {
    const dto = await api.post<AuthResponseDto>(ENDPOINTS.AUTH.GOOGLE, {
      idToken,
      role,
      ...company,
    });
    return mapAuthResponse(dto);
  },
};
