import { FlutedGlass } from "@/components/ui/FlutedGlass";
import { LogoIcon } from "@/components/ui/Logo";
import styles from "./Homepage.module.css";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export function Hero() {
  return (
    <section className="home-hero glass-surface" aria-labelledby="home-title">
      <FlutedGlass />
      <div className={styles.intro} aria-hidden="true">
        <span className={styles.introSeal}><LogoIcon size={42} /></span>
      </div>
      <div className="hero-copy">
        <p className="hero-kicker">AI Contract Review</p>
        <h1 id="home-title">
          Spot hidden <em>risks</em> <br />
          before you sign
        </h1>
        <p className="hero-description">
          Get a plain-English risk summary, suggested edits and answers about your contract. No sign-up needed for your first review.
        </p>
        <div className="hero-actions">
          <Link className="button-ink group" href="/app/contracts/new">
            <span>Check a Contract</span>
            <ArrowUpRight
              size={15}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
          <Link className="demo-link group inline-flex items-center gap-1.5" href="#demo">
            <span>See live preview</span>
            <ArrowDown
              size={14}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-y-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
