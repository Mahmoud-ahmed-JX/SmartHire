/**
 * authStorage.ts
 *
 * All localStorage reads and writes in one place.
 * No library dependencies — just plain localStorage.
 *
 * If you ever want to switch to sessionStorage or cookies,
 * you only change this file.
 */

import type { AuthUser } from "../types";

const KEYS = {
  ACCESS_TOKEN: "smarthire_access_token",
  REFRESH_TOKEN: "smarthire_refresh_token",
  USER: "smarthire_user",
} as const;

export const authStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(KEYS.ACCESS_TOKEN);
  },

  setAccessToken(token: string): void {
    localStorage.setItem(KEYS.ACCESS_TOKEN, token);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(KEYS.REFRESH_TOKEN);
  },

  setRefreshToken(token: string): void {
    localStorage.setItem(KEYS.REFRESH_TOKEN, token);
  },

  getUser(): AuthUser | null {
    const raw = localStorage.getItem(KEYS.USER);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  },

  setUser(user: AuthUser): void {
    localStorage.setItem(KEYS.USER, JSON.stringify(user));
  },

  clear(): void {
    localStorage.removeItem(KEYS.ACCESS_TOKEN);
    localStorage.removeItem(KEYS.REFRESH_TOKEN);
    localStorage.removeItem(KEYS.USER);
  },

  hasSession(): boolean {
    return !!localStorage.getItem(KEYS.ACCESS_TOKEN);
  },
};
