/** Skeleton — reusable shimmer blocks for loading states */
import styles from "./Skeleton.module.css";

interface SkeletonProps {
  width?:  string | number;
  height?: string | number;
  radius?: string;
  className?: string;
}

/** Single shimmer block */
export function Skeleton({ width = "100%", height = 16, radius, className }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${styles.block} ${className ?? ""}`}
      style={{ width, height, borderRadius: radius }}
    />
  );
}

/** 4-column stat card row */
export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={styles.statGrid} style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.statCard}>
          <Skeleton width={40} height={40} radius="8px" />
          <Skeleton width="60%" height={28} className={styles.mt12} />
          <Skeleton width="80%" height={14} className={styles.mt6} />
        </div>
      ))}
    </div>
  );
}

/** Generic list of rows */
export function ListSkeleton({ rows = 5, showAvatar = false }: { rows?: number; showAvatar?: boolean }) {
  return (
    <div className={styles.list}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={styles.listRow}>
          {showAvatar && <Skeleton width={40} height={40} radius="50%" className={styles.flexShrink} />}
          <div className={styles.listRowBody}>
            <Skeleton width="55%" height={14} />
            <Skeleton width="35%" height={12} className={styles.mt6} />
          </div>
          <Skeleton width={60} height={24} radius="var(--radius-full)" className={styles.flexShrink} />
        </div>
      ))}
    </div>
  );
}

/** Card grid (e.g. job cards) */
export function CardGridSkeleton({ cols = 2, rows = 3 }: { cols?: number; rows?: number }) {
  return (
    <div className={styles.cardGrid} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: cols * rows }).map((_, i) => (
        <div key={i} className={styles.card}>
          <Skeleton width="70%" height={18} />
          <Skeleton width="40%" height={13} className={styles.mt8} />
          <Skeleton height={48} className={styles.mt12} />
          <div className={styles.cardFooter}>
            <Skeleton width={80} height={24} radius="var(--radius-full)" />
            <Skeleton width={80} height={32} radius="var(--radius)" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Full page skeleton with header + stat cards + table */
export function PageSkeleton({ hasStats = true, listRows = 5 }: { hasStats?: boolean; listRows?: number }) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <Skeleton width={220} height={28} />
        <Skeleton width={140} height={14} className={styles.mt8} />
      </div>
      {hasStats && <StatCardsSkeleton />}
      <div className={styles.tableCard}>
        <div className={styles.tableCardHeader}>
          <Skeleton width={180} height={18} />
          <Skeleton width={120} height={36} radius="var(--radius)" />
        </div>
        <ListSkeleton rows={listRows} showAvatar />
      </div>
    </div>
  );
}
