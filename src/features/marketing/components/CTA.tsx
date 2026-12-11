import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./Homepage.module.css";

export function CTA() {
  return (
    <section className={`closing-section ${styles.closing}`} aria-labelledby="closing-title">
      <div className={styles.envelope}>
        <div className={styles.letter}>
          <p className="section-label">FREE TO START</p>
          <h2 id="closing-title">
            Sign your next deal <br />
            with <em>confidence</em>
          </h2>
          <div className="hero-actions">
            <Link href="/app/contracts/new" className="button-ink group">
              <span>Check a Contract Free</span>
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
        <div className={styles.flap} aria-hidden="true" />
      </div>
    </section>
  );
}
