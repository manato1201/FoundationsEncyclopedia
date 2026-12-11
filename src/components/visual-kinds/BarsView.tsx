import type { CSSProperties } from "react";
import type { BarsSpec } from "@/lib/visual/schema";
import { barsState, legendMap, toneAt } from "@/lib/visual/state";
import styles from "./BarsView.module.css";

type BarsViewProps = { spec: BarsSpec; step: number; still?: boolean };

/**
 * bars: 量の棒が段ごとに伸び縮みする。目盛り(max)は全段で固定なので、
 * 段が進んだときの増減がそのまま長さの差として読める。
 */
export function BarsView({ spec, step }: BarsViewProps) {
  const { values, labels, state, focus } = barsState(spec, step);
  const legend = legendMap(spec);
  const max = spec.max ?? 100;
  const hasFocus = focus.size > 0;

  return (
    <div className={styles.root} role="table" aria-label={spec.scaleLabel ?? "量の棒"}>
      <div className={styles.head} role="row">
        <span role="columnheader">ITEM</span>
        <span className={styles.headBar} role="columnheader">
          <span className={styles.scaleLabel}>{spec.scaleLabel ?? ""}</span>
          <span className={styles.ticks} aria-hidden="true">
            <span>0</span>
            <span>
              {max}
              {spec.unit ?? ""}
            </span>
          </span>
        </span>
        <span role="columnheader">VALUE</span>
      </div>
      {spec.bars.map((bar, index) => {
        const value = values[bar.id] ?? 0;
        const stateEntry = state[bar.id] ? legend.get(state[bar.id]) : undefined;
        const tone = stateEntry?.tone ?? bar.tone ?? toneAt(index);
        return (
          <div
            key={bar.id}
            className={styles.row}
            role="row"
            data-focus={focus.has(bar.id) ? "" : undefined}
            data-dim={hasFocus && !focus.has(bar.id) ? "" : undefined}
            data-tone={tone}
          >
            <span className={styles.label} role="cell">
              <span className={styles.pointer} aria-hidden="true">
                ▶
              </span>
              {bar.label}
              {stateEntry ? (
                <span className={styles.state} data-tone={stateEntry.tone}>
                  {stateEntry.mark} {stateEntry.label}
                </span>
              ) : null}
            </span>
            <span className={styles.barCell} role="cell" aria-hidden="true">
              <span className={styles.track}>
                <span
                  className={styles.bar}
                  style={{ "--b": Math.min(1, Math.max(0, value / max)) } as CSSProperties}
                />
              </span>
            </span>
            <span className={styles.value} role="cell">
              {labels[bar.id] ?? `${value}${spec.unit ?? ""}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}
