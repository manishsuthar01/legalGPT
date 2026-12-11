"use client";

import { useScrollSteps } from "./useScrollSteps";
import { FileText, Lock, ShieldCheck, Trash2 } from "lucide-react";
import styles from "./Homepage.module.css";

const safeguards = [
  { id: "private", icon: Lock, title: "Private workspace", detail: "Only you can view your uploaded agreements." },
  { id: "transit", icon: ShieldCheck, title: "Encrypted in transit", detail: "Protected from upload to review." },
  { id: "delete", icon: Trash2, title: "Delete anytime", detail: "Remove any document permanently with one click." },
] as const;

export function Security() {
  const { sectionRef, panelRef, selected, selectStep } = useScrollSteps(safeguards.length);
  const { id, icon: Seal } = safeguards[selected];

  return (
    <section ref={sectionRef} id="security" className={styles.scrollSection} aria-labelledby="privacy-title">
      <div ref={panelRef} className={styles.security}>
        <div className={`security-inner ${styles.spread}`}>
          <div>
            <p className="section-label">Privacy</p>
            <h2 id="privacy-title">Your contracts <br />stay <em>yours</em></h2>
            <p className={styles.summary}>
              Your files stay isolated to your account and are never shared with other users.
            </p>
            <fieldset className={styles.choices}>
              <legend className="sr-only">Explore the privacy safeguards</legend>
              {safeguards.map(({ id: value, icon: Icon, title: label, detail }, index) => (
                <label key={value} className={styles.choice}>
                  <input className="sr-only" type="radio" name="privacy-preview" value={value}
                    checked={selected === index} onChange={() => selectStep(index)} />
                  <span className={styles.choiceIcon}><Icon size={19} aria-hidden="true" /></span>
                  <span><strong>{label}</strong><small>{detail}</small></span>
                  <span className={styles.radioMark} aria-hidden="true" />
                </label>
              ))}
            </fieldset>
          </div>
          <div className={styles.stage} data-state={id} aria-hidden="true">
            <div className={styles.folder}>
              <div className={styles.folderBack} />
              <div className={styles.paperStack}>
                <div className={styles.backPage} />
                <div className={styles.page}>
                  <FileText size={18} />
                  <div className={styles.documentTitle}>Agreement</div>
                  <div className={styles.lines} />
                </div>
              </div>
              <div className={styles.folderFront}>
                <span className={styles.seal}><Seal size={29} strokeWidth={1.45} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
