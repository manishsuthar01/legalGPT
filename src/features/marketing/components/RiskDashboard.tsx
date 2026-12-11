"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Check, FileText, Pause, PencilLine, Play, Undo2 } from "lucide-react";
import Link from "next/link";
import styles from "./RiskDashboard.module.css";

interface RiskItem {
  id: string;
  sectionLabel: string;
  clauseRef: string;
  title: string;
  severity: "high" | "medium";
  impactPoints: number;
  summary: string;
  originalText: string;
  fixedText: string;
}

const mockRisks: RiskItem[] = [
  {
    id: "risk-1",
    sectionLabel: "Liability",
    clauseRef: "Section 8.2",
    title: "Unlimited Liability",
    severity: "high",
    impactPoints: 28,
    summary: "Leaves you exposed to uncapped financial claims.",
    originalText:
      "Vendor shall indemnify Customer from all losses, damages, and liabilities without any limit or cap whatsoever.",
    fixedText:
      "Vendor's total liability is capped at fees paid in the past 12 months, excluding indirect damages.",
  },
  {
    id: "risk-2",
    sectionLabel: "Ownership",
    clauseRef: "Section 14.1",
    title: "Broad IP Transfer",
    severity: "high",
    impactPoints: 24,
    summary: "Gives away your existing tools and templates.",
    originalText:
      "All work, tools, and intellectual property used during this project become the exclusive property of Client.",
    fixedText:
      "Your pre-existing tools remain yours; Client owns only the final deliverables created under this agreement.",
  },
  {
    id: "risk-3",
    sectionLabel: "Renewal",
    clauseRef: "Section 19.3",
    title: "90-Day Lock-In",
    severity: "medium",
    impactPoints: 14,
    summary: "Requires 90 days notice to cancel instead of 30.",
    originalText:
      "Contract auto-renews for another year unless canceled in writing at least 90 days before renewal.",
    fixedText:
      "Contract renews yearly unless either party sends a simple written notice 30 days beforehand.",
  },
];

export function RiskDashboard() {
  const [selected, setSelected] = useState(0);
  const [fixed, setFixed] = useState<Record<string, boolean>>({});
  const [playing, setPlaying] = useState(true);
  const [tourStep, setTourStep] = useState<number | null>(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const inView = useInView(stageRef, { amount: 0.35 });
  const reducedMotion = useReducedMotion();
  const [requestedPlayback, setRequestedPlayback] = useState(false);
  const runTour = playing && (!reducedMotion || requestedPlayback);

  useEffect(() => {
    if (!inView || !runTour || tourStep === null) return;
    const timer = window.setTimeout(() => {
      if (tourStep === 1) {
        setSelected(1);
      } else {
        const id = mockRisks[tourStep === 0 ? 0 : 1].id;
        setFixed(previous => ({ ...previous, [id]: true }));
      }
      if (tourStep === 2) setPlaying(false);
      setTourStep(tourStep === 2 ? null : tourStep + 1);
    }, tourStep === 0 ? 4500 : 2600);
    return () => window.clearTimeout(timer);
  }, [inView, runTour, tourStep]);

  function toggleWalkthrough() {
    if (runTour) {
      setPlaying(false);
      return;
    }
    if (tourStep === null) {
      setSelected(0);
      setFixed({});
      setTourStep(0);
    }
    setRequestedPlayback(true);
    setPlaying(true);
  }

  function takeControl() {
    setPlaying(false);
    setTourStep(null);
  }

  const active = mockRisks[selected];
  const applied = Boolean(fixed[active.id]);
  const score = mockRisks.reduce((value, risk) => value - (fixed[risk.id] ? risk.impactPoints : 0), 78);
  const level = score >= 60 ? "High" : score >= 35 ? "Moderate" : "Balanced";

  return (
    <section id="demo" className={styles.section} aria-labelledby="demo-heading">
      <div className={styles.inner}>
        <header className={styles.intro}>
          <div>
            <p className={`section-label ${styles.label}`}>Live preview</p>
            <h2 id="demo-heading">Click a clause to <em>fix it</em></h2>
          </div>
          <div className={styles.score} role="meter" aria-label="Contract risk score" aria-valuenow={score}
            aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${score} out of 100, ${level} risk`}>
            <div className={styles.dial} aria-hidden="true" style={{ "--angle": `${score * 1.8}deg` } as CSSProperties}>
              <i className={styles.needle} />
            </div>
            <div><small>Risk score</small><strong>{score}<span> / 100</span></strong></div>
          </div>
        </header>

        <div ref={stageRef} className={styles.workspace}>
          <fieldset className={styles.tabs} onFocusCapture={takeControl}>
            <legend className="sr-only">Choose a contract clause</legend>
            {mockRisks.map((risk, index) => (
              <label key={risk.id} className={styles.tab} data-selected={selected === index}>
                <input className="sr-only" type="radio" name="preview-clause" checked={selected === index}
                  onChange={() => { takeControl(); setSelected(index); }} />
                <span className={styles.tabMark} data-fixed={Boolean(fixed[risk.id])} aria-hidden="true">
                  {fixed[risk.id] ? <Check size={12} /> : "§"}
                </span>
                {risk.sectionLabel}
                {fixed[risk.id] && <span className="sr-only">, edit applied</span>}
              </label>
            ))}
          </fieldset>

          <div className={styles.board}>
            <div className={styles.toolbar}>
              <span><FileText size={15} aria-hidden="true" />service_agreement.pdf</span>
              <button type="button" onClick={toggleWalkthrough}>
                {runTour ? <Pause size={13} /> : <Play size={13} />}
                {runTour ? "Pause walkthrough" : tourStep === null ? "Replay walkthrough" : tourStep === 0 ? "Play walkthrough" : "Resume walkthrough"}
              </button>
            </div>

            <div className={styles.spread}>
              <article className={styles.document} aria-label="Contract excerpt">
                <div key={active.id} className={styles.excerpt}>
                  <p className={styles.reference}>{active.clauseRef}</p>
                  <h3>{active.sectionLabel}</h3>
                  <div className={styles.wording} key={String(applied)}>
                    {applied ? (
                      <>
                        <del>{active.originalText}</del>
                        <ins>{active.fixedText}</ins>
                      </>
                    ) : (
                      <button type="button" className={styles.highlight} aria-controls="demo-review"
                        onFocus={takeControl} onClick={() => editButtonRef.current?.focus()}>
                        <mark>{active.originalText}</mark>
                        <span className="sr-only">. Review the suggested edit.</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>

              <aside id="demo-review" className={styles.note} aria-label="Clause review">
                <div className={styles.noteHeader}>
                  <span><PencilLine size={16} />Review note</span>
                  <small data-tone={applied ? "fixed" : active.severity}>{applied ? "Fixed" : `${active.severity} risk`}</small>
                </div>
                <div key={active.id} className={styles.noteBody}>
                  <h4>{active.title}</h4>
                  <p>{active.summary}</p>
                  <div className={styles.proposal}>
                    <strong>{applied ? "Score change" : "Suggested wording"}</strong>
                    <p>{applied ? `−${active.impactPoints} points · Contract score ${score}/100` : active.fixedText}</p>
                  </div>
                </div>
                <button ref={editButtonRef} type="button" className={styles.apply} onFocus={takeControl}
                  onClick={() => { takeControl(); setFixed(previous => ({ ...previous, [active.id]: !previous[active.id] })); }}>
                  {applied ? <Undo2 size={15} /> : <Check size={16} />}
                  {applied ? "Undo edit" : "Apply suggested edit"}
                </button>
              </aside>
            </div>
          </div>
        </div>
        <Link href="/app/contracts/new" className={styles.link}>Try with your own contract <ArrowUpRight size={16} /></Link>
      </div>
    </section>
  );
}
