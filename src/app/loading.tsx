import Image from "next/image";
import logo from "./logo.png";
import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-busy="true">
      <span className="sr-only">Loading page</span>
      <div className={styles.indicator} aria-hidden="true">
        <span className={styles.mark}>
          <span className={styles.orbit} />
          <Image src={logo} alt="" width={42} height={44} unoptimized loading="eager" className={styles.logo} />
        </span>
        <span className={styles.label}>Loading</span>
      </div>
    </div>
  );
}
