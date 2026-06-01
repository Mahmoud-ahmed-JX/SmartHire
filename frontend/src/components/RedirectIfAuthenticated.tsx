/**
 * RedirectIfAuthenticated.tsx
 *
 * Wraps public auth pages (/login, /register, etc.).
 * If the user is already logged in, redirect to their dashboard.
 */

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";

const ROLE_HOME: Record<UserRole, string> = {
  Candidate: "/candidate",
  HR: "/hr",
  Admin: "/admin",
};

export function RedirectIfAuthenticated() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null; // wait silently

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME[user.role] ?? "/"} replace />;
  }

  return <Outlet />;
}
