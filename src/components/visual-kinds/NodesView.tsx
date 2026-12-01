"use client";

import type { NodesSpec } from "@/lib/visual/schema";
import { splitPort } from "@/lib/visual/schema";
import { legendMap, nodesState } from "@/lib/visual/state";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import styles from "./NodesView.module.css";

type NodesViewProps = { spec: NodesSpec; step: number; still?: boolean };
type NodeDef = NodesSpec["nodes"][number];

const COL_W = 224;
const NODE_W = 176;
const HEAD = 30;
const PORT = 22;
const GAP_Y = 26;
const PAD = 28;
/** 流れる点の出発のずれ(秒) */
const DOT_DELAYS = [0, 0.5];

/** ポートの中心の高さ(ノードの上端から) */
function portY(index: number): number {
  return HEAD + index * PORT + PORT / 2 + 2;
}

/**
 * animateMotion を、要素が DOM に入った時点から始める。
 * begin="0s" は SVG 文書の開始からの時刻なので、段が進んでから足した点は「もう終わった」扱いで止まってしまう。
 * begin="indefinite" にして、ここで始める(関数を固定して、再描画のたびに始め直さない)。
 */
function startMotion(element: SVGAnimateMotionElement | null) {
  element?.beginElementAt(Number(element.dataset.delay ?? 0));
}

/** 列ごとに row の順で上から積み、各ノードの位置と高さ・全体の大きさを決める */
function layoutNodes(nodes: NodeDef[]) {
  const byCol = new Map<number, (NodeDef & { order: number })[]>();
  nodes.forEach((node, index) => {
    const list = byCol.get(node.col) ?? [];
    list.push({ ...node, order: node.row ?? index });
    byCol.set(node.col, list);
  });
  const layout = new Map<string, { x: number; y: number; h: number }>();
  let height = 0;
  for (const [col, list] of byCol) {
    list.sort((a, b) => a.order - b.order);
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
  const cols = Math.max(...nodes.map((node) => node.col)) + 1;
  return { layout, width: PAD * 2 + (cols - 1) * COL_W + NODE_W, height };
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
  const reduced = useReducedMotion();
  const motion = !still && !reduced;
  const { layout, width: W, height } = layoutNodes(spec.nodes);
  const byId = new Map(spec.nodes.map((node) => [node.id, node]));

  const portPos = (ref: string, side: "in" | "out") => {
    const port = splitPort(ref);
    const node = port ? byId.get(port[0]) : undefined;
    const p = port ? layout.get(port[0]) : undefined;
    if (!port || !node || !p) return null;
    const list = side === "in" ? (node.inputs ?? []) : (node.outputs ?? []);
    return {
      node: port[0],
      x: side === "in" ? p.x : p.x + NODE_W,
      y: p.y + portY(Math.max(0, list.indexOf(port[1]))),
    };
  };

  /** ポートの丸と名前(値があれば、入力は名前の右・出力は名前の左に「= 値」) */
  const renderPorts = (node: NodeDef, side: "in" | "out") =>
    (side === "in" ? (node.inputs ?? []) : (node.outputs ?? [])).map(
      (port, index) => {
        const y = portY(index);
        const value = values[`${node.id}.${port}`];
        const out = side === "out";
        return (
          <g key={`${side}-${port}`}>
            <circle
              className={styles.port}
              cx={out ? NODE_W : 0}
              cy={y}
              r={4.5}
              data-out={out ? "" : undefined}
            />
            <text
              className={styles.portLabel}
              x={out ? NODE_W - 10 : 10}
              y={y + 4}
              textAnchor={out ? "end" : undefined}
            >
              {out && value ? (
                <tspan className={styles.value}>{value} = </tspan>
              ) : null}
              {port}
              {!out && value ? (
                <tspan className={styles.value}> = {value}</tspan>
              ) : null}
            </text>
          </g>
        );
      },
    );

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
            connected.has(edge.id) && shown.has(a.node) && shown.has(b.node);
          const flowing = flow.has(edge.id) && on;
          return (
            <g
              key={edge.id}
              className={styles.edge}
              data-hidden={on ? undefined : ""}
              data-flow={flowing ? "" : undefined}
              data-tone={flowing ? "blue" : undefined}
            >
              <path d={d} />
              {flowing && motion
                ? DOT_DELAYS.map((delay) => (
                    // 段ごとに key を変え、同じ線が続けて流れる段でも点を出発点から流し直す
                    <circle key={`${step}-${delay}`} r={4} className={styles.dot}>
                      <animateMotion
                        ref={startMotion}
                        data-delay={delay}
                        dur="1.2s"
                        begin="indefinite"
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
              {renderPorts(node, "in")}
              {renderPorts(node, "out")}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
