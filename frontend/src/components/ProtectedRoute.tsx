/**
 * ProtectedRoute.tsx
 *
 * Wraps every /candidate and /hr route.
 * Uses React Router's <Outlet /> pattern — no library needed.
 *
 * Checks (in order):
 * 1. Still loading?  → show spinner
 * 2. Not logged in?  → redirect to /login
 * 3. Wrong role?     → redirect to correct dashboard
 * 4. All good?       → render the page
 */

import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";
import styles from "./ProtectedRoute.module.css";

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

const ROLE_HOME: Record<UserRole, string> = {
  Candidate: "/candidate",
  HR: "/hr",
  Admin: "/admin",
};

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // 1. Session is being restored from localStorage
  if (isLoading) {
    return (
      <div className={styles.loader}>
        <div className={styles.spinner} />
      </div>
    );
  }

  // 2. Not logged in
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Logged in but wrong role
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  // 4. All checks passed
  return <Outlet />;
}
