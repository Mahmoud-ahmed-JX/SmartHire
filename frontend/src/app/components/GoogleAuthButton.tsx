import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../services/authApi";
import { useToast } from "./Toast";

const ROLE_HOME: Record<string, string> = {
  Candidate: "/candidate",
  HR: "/hr",
  Admin: "/admin",
};

/**
 * Real Google sign-in. Renders Google's official button (returns an ID-token
 * `credential`, which is what the backend's GoogleJsonWebSignature validator
 * expects). On signup pages pass `role="Candidate"` or `role="HR"` so a new
 * account is created with the right role.
 */
export default function GoogleAuthButton({ role }: { role?: string }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();

  return (
    <div className="w-full flex justify-center">
      <GoogleLogin
        useOneTap={false}
        text={role ? "signup_with" : "signin_with"}
        width="320"
        onSuccess={async (cred) => {
          if (!cred.credential) {
            showToast("Google sign-in failed: no credential returned", "error");
            return;
          }
          try {
            const response = await authApi.googleLogin(cred.credential, role);
            login(response);
            showToast(`Welcome, ${response.user.fullName}!`, "success");
            navigate(ROLE_HOME[response.user.role] ?? "/", { replace: true });
          } catch (err) {
            const msg = err instanceof Error ? err.message : "Google sign-in failed";
            showToast(msg, "error");
          }
        }}
        onError={() => showToast("Google sign-in was cancelled or failed", "error")}
      />
    </div>
  );
}
