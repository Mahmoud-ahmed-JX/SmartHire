import { Component, ErrorInfo, ReactNode } from "react";
import styles from "./ErrorBoundary.module.css";

interface Props  { children: ReactNode; }
interface State  { hasError: boolean; error: Error | null; }

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Optional: POST client error to a logging endpoint
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.iconWrap}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <path d="M12 9v4"/><path d="M12 17h.01"/>
            </svg>
          </div>
          <h1 className={styles.title}>Something went wrong</h1>
          <p className={styles.desc}>An unexpected error occurred. This has been logged and will be fixed.</p>
          {this.state.error && (
            <div className={styles.errorDetail}><code>{this.state.error.message}</code></div>
          )}
          <div className={styles.actions}>
            <button onClick={this.handleReset} className={styles.homeBtn}>Go to Home</button>
            <button onClick={() => window.location.reload()} className={styles.retryBtn}>Try Again</button>
          </div>
        </div>
      </div>
    );
  }
}
