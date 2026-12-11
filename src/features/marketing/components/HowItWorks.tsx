"use client";

import { AlertTriangle, ArrowLeft, ArrowRight, Check, FileText } from "lucide-react";
import { useScrollSteps } from "./useScrollSteps";
import styles from "./Process.module.css";
import home from "./Homepage.module.css";

const risks = [
  { section: "8.2", title: "Unlimited liability", severity: "High" },
  { section: "14.1", title: "Broad IP ownership", severity: "High" },
  { section: "19.3", title: "90-day auto-renewal", severity: "Medium" },
] as const;

const pages = [
  {
    title: "Your contract",
    status: "Uploaded",
    body: (
      <>
        <div className={styles.file}>
          <FileText size={27} strokeWidth={1.25} aria-hidden="true" />
          <div><strong>Client_Service_Agreement.pdf</strong><small>14 pages ready</small></div>
        </div>
        {["Liability", "Ownership", "Renewal"].map(topic => (
          <div className={styles.entry} key={topic}>
            <span>{topic}</span><span className={styles.checked}><Check size={13} /> Scanned</span>
          </div>
        ))}
      </>
    ),
  },
  {
    title: "Risk check",
    status: "3 found",
    body: risks.map(risk => (
      <div className={styles.risk} key={risk.section}>
        <small>§ {risk.section}</small><strong>{risk.title}</strong>
        <span data-level={risk.severity}><AlertTriangle size={12} /> {risk.severity}</span>
      </div>
    )),
  },
  {
    title: "Suggested edit",
    status: "Balanced",
    body: (
      <>
        <small className={styles.clause}>Section 8.2</small>
        <del className={styles.original}>Vendor is liable for all damages without any limit.</del>
        <ins className={styles.edit}>Total liability is capped at fees paid in the past 12 months.</ins>
      </>
    ),
  },
];

export function HowItWorks() {
  const { sectionRef, panelRef, selected, selectStep } = useScrollSteps(pages.length, 10);

  return (
    <section id="how-it-works" ref={sectionRef} className={`${home.scrollSection} ${styles.section}`} aria-labelledby="process-title">
      <div ref={panelRef} className={styles.panel}>
        <h2 id="process-title" className={styles.heading}>How it works</h2>
        <div className={styles.deck}>
          {pages.map(({ title, status, body }, index) => (
            <article key={title} className={styles.leaf} aria-hidden={selected !== index}
              data-turned={index < selected} style={{ zIndex: pages.length - index }}>
              <div className={styles.face}>
                <header className={styles.masthead}>
                  <span><FileText size={14} aria-hidden="true" /> Service agreement</span>
                  <span>0{index + 1} / 03</span>
                </header>
                <h3>{title}</h3>
                <div>{body}</div>
                <footer className={styles.stamp}><Check size={13} aria-hidden="true" />{status}</footer>
              </div>
              <div className={styles.reverse} aria-hidden="true" />
            </article>
          ))}
        </div>
        <div className={styles.controls} role="group" aria-label="Contract pages">
          <button type="button" aria-label="Previous contract page" disabled={selected === 0}
            onClick={() => selectStep(selected - 1)}><ArrowLeft size={18} /></button>
          <span className="sr-only" role="status">Page {selected + 1} of 3. {pages[selected].title}.</span>
          <button type="button" aria-label="Next contract page" disabled={selected === pages.length - 1}
            onClick={() => selectStep(selected + 1)}><ArrowRight size={18} /></button>
        </div>
      </div>
    </section>
  );
}
