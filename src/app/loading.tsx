import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-busy="true" aria-label="Loading page">
      <span className={styles.track} aria-hidden="true"><span className={styles.bar} /></span>
      <span className="sr-only">Loading page</span>
    </div>
  );
}
