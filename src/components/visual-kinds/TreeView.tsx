"use client";

import { useLayoutEffect, useRef } from "react";
import type { TreeSpec } from "@/lib/visual/schema";
import { legendMap, prefersReducedMotion, treeState } from "@/lib/visual/state";
import styles from "./TreeView.module.css";

type TreeViewProps = { spec: TreeSpec; step: number; still?: boolean };

/**
 * tree:
 * - mode: tree — 親子の木(字下げ+罫線)。親が変わると行が移る(FLIP で滑る)。
 * - mode: stack — 上から順に評価される積み重ね。左に順番、run の項目に実行の番号、loop に ↻、最後に結果。
 * 無効(enabled: false)の項目は薄く・取り消し線。凡例の状態は箱の色+記号。
 */
export function TreeView({ spec, step, still = false }: TreeViewProps) {
  const t = treeState(spec, step);
  const legend = legendMap(spec);
  const byId = new Map(spec.items.map((item) => [item.id, item]));
  const rootRef = useRef<HTMLOListElement>(null);
  const previous = useRef(new Map<string, number>());

  // 行の並びが変わったとき、前の位置から滑らせる(transform)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const animate = !still && !prefersReducedMotion();
    const next = new Map<string, number>();
    root.querySelectorAll<HTMLElement>("[data-row]").forEach((element) => {
      const id = element.dataset.row ?? "";
      const top = element.offsetTop;
      next.set(id, top);
      const before = previous.current.get(id);
      if (animate && before !== undefined && Math.abs(before - top) > 1) {
        element.animate(
          [
            { transform: `translateY(${before - top}px)` },
            { transform: "none" },
          ],
          { duration: 420, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
        );
      }
    });
    previous.current = next;
  }, [step, still]);

  // 並び: tree は深さ優先(spec の順)、stack は order の順
  const rows: { id: string; depth: number }[] = [];
  if (spec.mode === "tree") {
    const children = new Map<string | null, string[]>();
    for (const item of spec.items) {
      if (!t.revealed.has(item.id)) continue;
      const parent = t.parent[item.id] ?? null;
      const key = parent && t.revealed.has(parent) ? parent : null;
      children.set(key, [...(children.get(key) ?? []), item.id]);
    }
    const walk = (parent: string | null, depth: number) => {
      for (const id of children.get(parent) ?? []) {
        rows.push({ id, depth });
        walk(id, depth + 1);
      }
    };
    walk(null, 0);
  } else {
    t.order
      .filter((id) => t.revealed.has(id))
      .forEach((id) => rows.push({ id, depth: 0 }));
  }
  const runIndex = new Map(t.run.map((id, index) => [id, index + 1]));
  const hasValues = Object.keys(t.values).length > 0;

  return (
    <div className={styles.wrap} data-mode={spec.mode}>
      {hasValues && spec.valueLabel ? (
        <div className={styles.head} aria-hidden="true">
          <span>{spec.mode === "stack" ? "上から順に評価" : "階層"}</span>
          <span>{spec.valueLabel}</span>
        </div>
      ) : null}
      <ol ref={rootRef} className={styles.list}>
        {rows.map(({ id, depth }, index) => {
          const item = byId.get(id);
          if (!item) return null;
          const entry = t.state[id] ? legend.get(t.state[id]) : undefined;
          const off = t.enabled[id] === false;
          const run = runIndex.get(id);
          return (
            <li
              key={id}
              data-row={id}
              className={styles.row}
              style={{
                paddingLeft: `calc(${depth} * 1.5rem + var(--space-2))`,
              }}
              data-depth={depth}
              data-off={off ? "" : undefined}
              data-run={run ? "" : undefined}
              data-focus={t.focus.has(id) ? "" : undefined}
              data-tone={entry?.tone ?? (run ? "blue" : undefined)}
            >
              {spec.mode === "stack" ? (
                <span className={styles.order}>{index + 1}</span>
              ) : depth > 0 ? (
                <span className={styles.branch} aria-hidden="true">
                  └
                </span>
              ) : null}
              <span className={styles.box} aria-hidden="true">
                {entry ? entry.mark : ""}
              </span>
              {/* 状態は箱の色+記号で見せ、読み上げには凡例の名前を渡す */}
              {entry ? (
                <span className={styles.srOnly}>({entry.label})</span>
              ) : null}
              <span className={styles.label}>
                {item.label}
                {item.tag ? (
                  <span className={styles.tag}>{item.tag}</span>
                ) : null}
                {item.note ? (
                  <span className={styles.note}>{item.note}</span>
                ) : null}
              </span>
              {run ? <span className={styles.run}>実行 {run}</span> : null}
              {t.loop.has(id) ? (
                <span className={styles.loop} role="img" aria-label="繰り返す">
                  ↻
                </span>
              ) : null}
              {off ? <span className={styles.offTag}>無効</span> : null}
              {hasValues ? (
                <span className={styles.value}>{t.values[id] ?? ""}</span>
              ) : null}
            </li>
          );
        })}
      </ol>
      {spec.mode === "stack" && t.result ? (
        <p className={styles.result}>
          <span className={styles.resultHead}>結果</span> {t.result}
        </p>
      ) : null}
    </div>
  );
}
