import { Link } from "react-router-dom";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon = "📭", title, description, actionLabel, actionTo, onAction }: EmptyStateProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>{icon}</div>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.desc}>{description}</p>}
      {actionLabel && actionTo  && <Link    to={actionTo} className={styles.btn}>{actionLabel}</Link>}
      {actionLabel && onAction  && <button  onClick={onAction} className={styles.btn}>{actionLabel}</button>}
    </div>
  );
}
