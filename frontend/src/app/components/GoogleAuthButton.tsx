import { useEffect, useRef, useState } from "react";
import { GoogleLogin, type GoogleLoginProps } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { authApi } from "../../services/authApi";
import { useToast } from "./Toast";

const ROLE_HOME: Record<string, string> = {
  Candidate: "/candidate",
  HR: "/hr",
  Admin: "/admin",
};

type GoogleCompanyPayload = {
  companyName?: string;
  industry?: string;
  companySize?: string;
  website?: string;
  description?: string;
};

type GoogleAuthButtonProps = {
  role?: string;
  company?: GoogleCompanyPayload;
  className?: string;
  buttonClassName?: string;
  disabled?: boolean;
  disabledText?: string;
  loadingText?: string;
  text?: GoogleLoginProps["text"];
  onCredential?: (idToken: string) => void | Promise<void>;
  onError?: (error: Error) => void;
};

const FALLBACK_BUTTON_CLASS =
  "w-full flex items-center justify-center gap-3 rounded border border-zinc-300 bg-white px-4 py-2 text-sm text-zinc-700 disabled:cursor-not-allowed disabled:opacity-60";

function asError(err: unknown, fallback: string): Error {
  if (err instanceof Error) return err;
  return new Error(fallback);
}

/**
 * Real Google sign-in. Renders Google's official button (returns an ID-token
 * `credential`, which is what the backend's GoogleJsonWebSignature validator
 * expects). On signup pages pass `role="Candidate"` or `role="HR"` so a new
 * account is created with the right role.
 */
export default function GoogleAuthButton({
  role,
  company,
  className,
  buttonClassName,
  disabled = false,
  disabledText = "Continue with Google",
  loadingText = "Signing in with Google...",
  text,
  onCredential,
  onError,
}: GoogleAuthButtonProps) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [buttonWidth, setButtonWidth] = useState(320);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateWidth = () => {
      const width = Math.floor(container.getBoundingClientRect().width);
      setButtonWidth(Math.max(220, Math.min(400, width || 320)));
    };

    updateWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleError = (err: unknown) => {
    const error = asError(err, "Google sign-in failed");
    if (onError) onError(error);
    else showToast(error.message, "error");
  };

  const fallbackClassName = buttonClassName ?? FALLBACK_BUTTON_CLASS;

  if (disabled || isLoading) {
    return (
      <div ref={containerRef} className={className ?? "w-full flex justify-center"}>
        <button type="button" className={fallbackClassName} disabled>
          {isLoading ? loadingText : disabledText}
        </button>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className ?? "w-full flex justify-center"}>
      <GoogleLogin
        useOneTap={false}
        text={text ?? (role ? "signup_with" : "signin_with")}
        width={buttonWidth}
        onSuccess={async (cred) => {
          if (!cred.credential) {
            handleError(new Error("Google sign-in failed: no credential returned"));
            return;
          }
          setIsLoading(true);
          try {
            if (onCredential) {
              await onCredential(cred.credential);
              return;
            }

            const response = await authApi.googleLogin(cred.credential, role, company);
            login(response);
            showToast(`Welcome, ${response.user.fullName}!`, "success");
            navigate(ROLE_HOME[response.user.role] ?? "/", { replace: true });
          } catch (err) {
            handleError(err);
          } finally {
            setIsLoading(false);
          }
        }}
        onError={() => handleError(new Error("Google sign-in was cancelled or failed"))}
      />
    </div>
  );
}
