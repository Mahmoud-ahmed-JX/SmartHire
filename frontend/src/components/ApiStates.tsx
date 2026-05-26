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
