import { ApiValidationError } from "../services/api";
import styles from "./ApiStates.module.css";

interface ApiErrorProps { message: string; onRetry?: () => void; }
export function ApiError({ message, onRetry }: ApiErrorProps) {
  return (
    <div className={styles.errorWrap}>
      <div className={styles.errorIcon}>⚠</div>
      <p className={styles.errorMsg}>{message}</p>
      {onRetry && <button onClick={onRetry} className={styles.retryBtn}>Try again</button>}
    </div>
  );
}

export function ServerErrors({ error }: { error: unknown }) {
  if (!error) return null;
  if (error instanceof ApiValidationError) {
    return (
      <div className={styles.serverErrors}>
        {error.errors.map((e, i) => <p key={i} className={styles.serverError}>• {e}</p>)}
      </div>
    );
  }
  return <div className={styles.serverErrors}><p className={styles.serverError}>{error instanceof Error ? error.message : String(error)}</p></div>;
}

interface ApiEmptyProps { title?: string; description?: string; }
export function ApiEmpty({ title = "No data found", description }: ApiEmptyProps) {
  return (
    <div className={styles.emptyWrap}>
      <div className={styles.emptyIcon}>📭</div>
      <p className={styles.emptyTitle}>{title}</p>
      {description && <p className={styles.emptyDesc}>{description}</p>}
    </div>
  );
}
