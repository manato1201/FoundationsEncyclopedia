"use client";

import { useSyncExternalStore } from "react";
import type { NodesSpec } from "@/lib/visual/schema";
import {
  legendMap,
  nodesState,
  prefersReducedMotion,
} from "@/lib/visual/state";
import styles from "./NodesView.module.css";

type NodesViewProps = { spec: NodesSpec; step: number; still?: boolean };

const COL_W = 224;
const NODE_W = 176;
const HEAD = 30;
const PORT = 22;
const GAP_Y = 26;
const PAD = 28;

/** 動きを減らす設定(OS と画面のスイッチ)の変化を購読する */
function subscribeMotion(onChange: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });
  return () => {
    media.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

/** "node.port" を分ける(最初の . で) */
function split(ref: string): [string, string] {
  const dot = ref.indexOf(".");
  return [ref.slice(0, dot), ref.slice(dot + 1)];
}

/**
 * nodes: 左から右へ列に並んだノード(見出し+入出力のポート)と、出力→入力の線(3 次ベジェ)。
 * - show された段からノードが現れ、connect された段から線がつながる(現れるのは opacity)。
 * - flow の線は太い凡例色になり、動きを減らしていなければ線の上を点が 2 回流れる(SVG の animateMotion)。
 * - values はポートの横に「= 値」で出す。
 */
export function NodesView({ spec, step, still = false }: NodesViewProps) {
  const { shown, connected, state, values, flow, focus } = nodesState(
    spec,
    step,
  );
  const legend = legendMap(spec);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    prefersReducedMotion,
    () => true,
  );
  const motion = !still && !reduced;

  // 配置: 列ごとに row の順で上から積む
  const cols = Math.max(...spec.nodes.map((node) => node.col)) + 1;
  const byCol = new Map<number, NodesSpec["nodes"]>();
  spec.nodes.forEach((node, index) => {
    const list = byCol.get(node.col) ?? [];
    list.push({ ...node, row: node.row ?? index });
    byCol.set(node.col, list);
  });
  const layout = new Map<string, { x: number; y: number; h: number }>();
  let height = 0;
  for (const [col, list] of byCol) {
    list.sort((a, b) => (a.row ?? 0) - (b.row ?? 0));
    let y = PAD;
    for (const node of list) {
      const ports = Math.max(
        node.inputs?.length ?? 0,
        node.outputs?.length ?? 0,
        1,
      );
      const h = HEAD + ports * PORT + 8;
      layout.set(node.id, { x: PAD + col * COL_W, y, h });
      y += h + GAP_Y;
    }
    height = Math.max(height, y - GAP_Y + PAD);
  }
  const W = PAD * 2 + (cols - 1) * COL_W + NODE_W;

  const portPos = (ref: string, side: "in" | "out") => {
    const [nodeId, port] = split(ref);
    const node = spec.nodes.find((n) => n.id === nodeId);
    const p = layout.get(nodeId);
    if (!node || !p) return null;
    const list = side === "in" ? (node.inputs ?? []) : (node.outputs ?? []);
    const index = Math.max(0, list.indexOf(port));
    return {
      x: side === "in" ? p.x : p.x + NODE_W,
      y: p.y + HEAD + index * PORT + PORT / 2 + 2,
    };
  };

  return (
    <div className={styles.scroll}>
      <svg
        className={styles.root}
        viewBox={`0 0 ${W} ${height}`}
        role="img"
        aria-label={spec.question}
      >
        {spec.edges.map((edge) => {
          const a = portPos(edge.from, "out");
          const b = portPos(edge.to, "in");
          if (!a || !b) return null;
          const bend = Math.max(40, (b.x - a.x) / 2);
          const d = `M${a.x},${a.y} C${a.x + bend},${a.y} ${b.x - bend},${b.y} ${b.x},${b.y}`;
          const on =
            connected.has(edge.id) &&
            shown.has(split(edge.from)[0]) &&
            shown.has(split(edge.to)[0]);
          const flowing = flow.has(edge.id) && on;
          return (
            <g
              key={edge.id}
              className={styles.edge}
              data-hidden={on ? undefined : ""}
              data-flow={flowing ? "" : undefined}
              data-tone={flowing ? "blue" : undefined}
            >
              <path id={`nv-${edge.id}`} d={d} />
              {flowing && motion
                ? [0, 0.5].map((begin) => (
                    <circle key={begin} r={4} className={styles.dot}>
                      <animateMotion
                        dur="1.2s"
                        begin={`${begin}s`}
                        repeatCount="2"
                        fill="freeze"
                        path={d}
                      />
                    </circle>
                  ))
                : null}
              {edge.label ? (
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 6}
                  className={styles.edgeLabel}
                >
                  {edge.label}
                </text>
              ) : null}
            </g>
          );
        })}
        {spec.nodes.map((node) => {
          const p = layout.get(node.id);
          if (!p) return null;
          const entry = state[node.id] ? legend.get(state[node.id]) : undefined;
          const tone = entry?.tone ?? node.tone;
          return (
            <g
              key={node.id}
              className={styles.node}
              transform={`translate(${p.x} ${p.y})`}
              data-tone={tone}
              data-on={entry ? "" : undefined}
              data-focus={focus.has(node.id) ? "" : undefined}
              data-hidden={shown.has(node.id) ? undefined : ""}
            >
              <rect
                className={styles.ring}
                x={-5}
                y={-5}
                width={NODE_W + 10}
                height={p.h + 10}
              />
              <rect className={styles.body} width={NODE_W} height={p.h} />
              <rect className={styles.head} width={NODE_W} height={HEAD - 6} />
              <text className={styles.title} x={8} y={16}>
                {node.label}
              </text>
              {node.tag ? (
                <text className={styles.tag} x={0} y={-6}>
                  {node.tag}
                </text>
              ) : null}
              {entry ? (
                <text className={styles.state} x={NODE_W - 6} y={-6}>
                  {entry.mark} {entry.label}
                </text>
              ) : null}
              {(node.inputs ?? []).map((port, index) => {
                const y = HEAD + index * PORT + PORT / 2 + 2;
                const value = values[`${node.id}.${port}`];
                return (
                  <g key={`in-${port}`}>
                    <circle className={styles.port} cx={0} cy={y} r={4.5} />
                    <text className={styles.portLabel} x={10} y={y + 4}>
                      {port}
                      {value ? (
                        <tspan className={styles.value}> = {value}</tspan>
                      ) : null}
                    </text>
                  </g>
                );
              })}
              {(node.outputs ?? []).map((port, index) => {
                const y = HEAD + index * PORT + PORT / 2 + 2;
                const value = values[`${node.id}.${port}`];
                return (
                  <g key={`out-${port}`}>
                    <circle
                      className={styles.port}
                      cx={NODE_W}
                      cy={y}
                      r={4.5}
                      data-out=""
                    />
                    <text
                      className={styles.portLabel}
                      x={NODE_W - 10}
                      y={y + 4}
                      textAnchor="end"
                    >
                      {value ? (
                        <tspan className={styles.value}>{value} = </tspan>
                      ) : null}
                      {port}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
