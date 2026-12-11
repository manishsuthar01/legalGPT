import type { CSSProperties } from "react";
import styles from "./FlutedGlass.module.css";

type FluteStyle = CSSProperties & { "--crest": string };

// Sample the upper curve of the illuminated sheet at each flute.
// The short highlight on each ridge breaks up the light along that curve.
function makeFlutes(count: number): FluteStyle[] {
  return Array.from({ length: count }, (_, index) => {
    const x = (index + 0.5) / count;
    const offset = (x - 0.67) / 0.64;
    const arc = Math.sqrt(Math.max(0, 1 - offset * offset));
    const crest = 97 - 85 * arc + 9 * (x - 0.67);
    return { "--crest": `${crest.toFixed(2)}%` } as FluteStyle;
  });
}

const fullWidthFlutes = makeFlutes(84);
const panelFlutes = makeFlutes(44);

export function FlutedGlass({ compact = false }: { compact?: boolean }) {
  return (
    <div aria-hidden="true" className={styles.glass}>
      <div className={styles.sheet} />
      <div className={styles.flutes}>
        {(compact ? panelFlutes : fullWidthFlutes).map((style, index) => (
          <span key={index} style={style} />
        ))}
      </div>
    </div>
  );
}
