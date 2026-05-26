import styles from "./LoadingSkeleton.module.css";

// Individual primitives
export function SkeletonLine({ short, medium }: { short?: boolean; medium?: boolean }) {
  return <div className={`${styles.shimmer} ${styles.line} ${short ? styles.lineShort : medium ? styles.lineMedium : ""}`} />;
}

export function SkeletonCard() {
  return <div className={`${styles.shimmer} ${styles.card}`} />;
}

export function SkeletonStatCard() {
  return <div className={`${styles.shimmer} ${styles.statCard}`} />;
}

export function SkeletonTableRow() {
  return <div className={`${styles.shimmer} ${styles.tableRow}`} />;
}

// Page-level skeletons
export function DashboardSkeleton() {
  return (
    <div className={styles.page}>
      <SkeletonLine medium />
      <div className={styles.statsGrid}>
        {[1,2,3,4].map(i => <SkeletonStatCard key={i} />)}
      </div>
      <SkeletonCard />
      <div className={styles.cardsList}>
        {[1,2,3,4,5].map(i => <SkeletonTableRow key={i} />)}
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className={styles.page}>
      <SkeletonLine medium />
      <div className={styles.cardsList}>
        {Array.from({ length: rows }, (_, i) => <SkeletonTableRow key={i} />)}
      </div>
    </div>
  );
}
