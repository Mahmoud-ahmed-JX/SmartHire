/**
 * AuthContext.tsx
 *
 * Global auth state using React Context + useReducer.
 * No external state library — pure React.
 *
 * Provides everywhere:
 * - user         → the logged-in AuthUser object (or null)
 * - isLoading    → true while restoring session from localStorage on first load
 * - login()      → saves tokens + user, updates state
 * - logout()     → clears tokens + user, updates state
 *
 * Usage in any component:
 *   const { user, login, logout } = useAuth();
 */

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
} from "react";
import { authStorage } from "../services/authStorage";
import type { AuthUser, LoginResponse } from "../types";

// ─── State shape ──────────────────────────────────────────────

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── Actions ──────────────────────────────────────────────────

type AuthAction =
  | { type: "HYDRATE"; payload: AuthUser | null }
  | { type: "LOGIN"; payload: AuthUser }
  | { type: "LOGOUT" };

// ─── Reducer ──────────────────────────────────────────────────

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "HYDRATE":
      return {
        user: action.payload,
        isAuthenticated: action.payload !== null,
        isLoading: false,
      };
    case "LOGIN":
      return {
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    case "LOGOUT":
      return {
        user: null,
        isAuthenticated: false,
        isLoading: false,
      };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────

interface AuthContextValue extends AuthState {
  login: (response: LoginResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isAuthenticated: false,
    isLoading: true, // always start as loading until hydration completes
  });

  // On first app load: restore session from localStorage
  useEffect(() => {
    const user = authStorage.getUser();
    const token = authStorage.getAccessToken();
    dispatch({
      type: "HYDRATE",
      payload: token && user ? user : null,
    });
  }, []);

  function login(response: LoginResponse) {
    authStorage.setAccessToken(response.accessToken);
    authStorage.setRefreshToken(response.refreshToken);
    authStorage.setUser(response.user);
    dispatch({ type: "LOGIN", payload: response.user });
  }

  function logout() {
    authStorage.clear();
    dispatch({ type: "LOGOUT" });
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
