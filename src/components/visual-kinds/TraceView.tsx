import type { TraceSpec } from "@/lib/visual/schema";
import { codeLines } from "@/lib/visual/schema";
import { traceState } from "@/lib/visual/state";
import styles from "./TraceView.module.css";

type TraceViewProps = { spec: TraceSpec; step: number; still?: boolean };

/**
 * trace: 左にコード(行番号つき)、右に変数・スタック・出力。
 * 段ごとに実行中の行が光り(行の左に ▶)、この段で値が変わった変数に印が付く。
 * 引き継ぐ状態(変数・スタック・出力)は traceState が 0..step を積み直して求める。
 */
export function TraceView({ spec, step }: TraceViewProps) {
  const { line, vars, stack, output, lastOutput, changed } = traceState(spec, step);
  const lines = codeLines(spec.code);
  const hasOutput = spec.steps.some((s) => s.output !== undefined);
  const panes = spec.panes ?? (hasOutput ? ["vars", "output"] : ["vars"]);

  return (
    <div className={styles.root}>
      <figure className={styles.code} aria-label={`コード(${spec.language})`}>
        <figcaption className={styles.lang}>{spec.language.toUpperCase()}</figcaption>
        <ol className={styles.lines}>
          {lines.map((text, index) => {
            const current = line === index + 1;
            return (
              <li key={index} className={styles.line} data-current={current ? "" : undefined} aria-current={current ? "step" : undefined}>
                <span className={styles.gutter} aria-hidden="true">
                  {current ? "▶" : ""}
                </span>
                <span className={styles.no} aria-hidden="true">
                  {index + 1}
                </span>
                <code className={styles.text}>{text || " "}</code>
              </li>
            );
          })}
        </ol>
      </figure>

      <div className={styles.side}>
        {panes.includes("vars") ? (
          <section className={styles.pane} aria-label="変数">
            <h4 className={styles.paneHead}>VARIABLES 変数</h4>
            <table className={styles.vars}>
              <tbody>
                {spec.vars.map((v) => {
                  const has = v.id in vars;
                  const isChanged = changed.has(v.id) && has;
                  return (
                    <tr key={v.id} data-changed={isChanged ? "" : undefined} data-tone={isChanged ? "amber" : undefined} data-empty={has ? undefined : ""}>
                      <th scope="row">{v.label}</th>
                      <td>
                        <span className={styles.value}>{has ? vars[v.id] : "—"}</span>
                        {isChanged ? <span className={styles.changed}> ← 変わった</span> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : null}

        {panes.includes("stack") ? (
          <section className={styles.pane} aria-label="呼び出しのスタック">
            <h4 className={styles.paneHead}>STACK 呼び出し(上が今)</h4>
            {stack.length === 0 ? (
              <p className={styles.empty}>(空)</p>
            ) : (
              <ol className={styles.stack}>
                {stack.map((frame, index) => (
                  <li key={`${frame.fn}-${index}`} className={styles.frame} data-top={index === 0 ? "" : undefined} data-tone={index === 0 ? "blue" : undefined}>
                    <span className={styles.fn}>{frame.fn}</span>
                    {frame.note ? <span className={styles.note}>{frame.note}</span> : null}
                  </li>
                ))}
              </ol>
            )}
          </section>
        ) : null}

        {panes.includes("output") ? (
          <section className={styles.pane} aria-label="出力">
            <h4 className={styles.paneHead}>OUTPUT 出力</h4>
            <pre className={styles.output}>
              {output.length === 0
                ? "(まだ何も出ていない)"
                : output.map((text, index) => (
                    <span key={index} className={styles.outLine} data-new={index >= output.length - lastOutput ? "" : undefined}>
                      {text}
                      {"\n"}
                    </span>
                  ))}
            </pre>
          </section>
        ) : null}
      </div>
    </div>
  );
}
