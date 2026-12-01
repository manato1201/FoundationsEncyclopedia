"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { MeshSpec } from "@/lib/visual/schema";
import { meshEdgeKey, meshEdges } from "@/lib/visual/schema";
import {
  legendMap,
  meshBounds,
  meshDepth,
  meshProject,
  meshState,
} from "@/lib/visual/state";
import styles from "./MeshView.module.css";

type MeshViewProps = { spec: MeshSpec; step: number; still?: boolean };
type MeshSvgProps = { spec: MeshSpec; step: number };

/**
 * three.js の 3D は、view: 3d の章を開いたときだけ読み込む(一覧・他の章には入らない)。
 * 読み込みに失敗したら(回線が切れた・チャンクが古い)、同じデータの SVG で描く。読み込み中は 3D の枠だけ出して場所を取っておく。
 */
const Mesh3D = dynamic(
  () =>
    import("./Mesh3D")
      .then((m) => m.Mesh3D)
      .catch(() => Mesh3DUnavailable),
  {
    ssr: false,
    loading: () => (
      <div className={styles.wrap}>
        <div className={styles.stage3d} />
      </div>
    ),
  },
);

/** Mesh3D の読み込みに失敗したときの代わり(同じ props を受け、SVG で描く) */
function Mesh3DUnavailable({ spec, step }: MeshSvgProps & { onFail?: () => void }) {
  return <MeshSvg spec={spec} step={step} />;
}

const W = 440;
const H = 300;
const PAD = 34;

/**
 * mesh: 頂点・辺・面の線画。段ごとに選択が光り、面・頂点が増え、頂点が動き、UV の展開図に切り替わる。
 * - 全段を通した頂点の範囲で縮尺を決める(段で図の大きさが変わらない)。
 * - view: 3d は three.js(Mesh3D)。縮小コマ・WebGL なし・読み込み失敗では、この SVG(等角投影)で描く。
 */
export function MeshView({ spec, step, still = false }: MeshViewProps) {
  const current = meshState(spec, step);
  const [failed, setFailed] = useState(false);
  if (current.view === "3d" && !still && !failed) {
    return <Mesh3D spec={spec} step={step} onFail={() => setFailed(true)} />;
  }
  return <MeshSvg spec={spec} step={step} />;
}

export function MeshSvg({ spec, step }: MeshSvgProps) {
  const s = meshState(spec, step);
  const legend = legendMap(spec);
  const view = s.view === "3d" ? "iso" : s.view;
  const uvMode = view === "uv";

  const { minX, maxX, minY, maxY } = meshBounds(spec, view);
  const scale = Math.min((W - PAD * 2) / Math.max(maxX - minX, 1e-6), (H - PAD * 2) / Math.max(maxY - minY, 1e-6));
  const offX = (W - (maxX - minX) * scale) / 2;
  const offY = (H - (maxY - minY) * scale) / 2;
  const to = (p: [number, number]) => [offX + (p[0] - minX) * scale, offY + (p[1] - minY) * scale] as const;
  const pos = (id: string) => {
    if (uvMode) {
      const uv = s.uv[id];
      return uv ? to([uv[0], 1 - uv[1]]) : null;
    }
    const p = s.verts[id];
    return p ? to(meshProject(p, view)) : null;
  };

  const selVerts = new Set(s.select.verts);
  const selFaces = new Set(s.select.faces);
  const seams = new Set(s.seams.map(([a, b]) => meshEdgeKey(a, b)));

  const faces = Object.entries(s.faces)
    .filter(([, list]) => list.every((v) => pos(v)))
    .map(([id, list]) => ({
      id,
      list,
      z: uvMode ? 0 : list.reduce((sum, v) => sum + meshDepth(s.verts[v], view), 0) / list.length,
    }))
    .sort((a, b) => a.z - b.z);
  const edges = meshEdges(s.faces, spec.lines ?? []).filter(([a, b]) => pos(a) && pos(b));

  return (
    <div className={styles.wrap}>
      <svg className={styles.root} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.question}>
        <text className={styles.viewTag} x={8} y={16}>
          {uvMode ? "UV 展開図" : view === "front" ? "正面" : view === "top" ? "上から" : "等角投影"}
        </text>
        {uvMode ? <rect className={styles.uvBox} x={to([0, 0])[0]} y={to([0, 0])[1]} width={scale} height={scale} /> : null}
        {faces.map((face) => {
          const entry = s.state[face.id] ? legend.get(s.state[face.id]) : undefined;
          const tone = selFaces.has(face.id) ? "amber" : entry?.tone;
          const points = face.list.map((v) => pos(v)!);
          return (
            <g key={face.id}>
              <polygon
                className={styles.face}
                points={points.map((p) => p.join(",")).join(" ")}
                data-tone={tone}
                data-on={tone ? "" : undefined}
                data-new={s.fresh.faces.has(face.id) ? "" : undefined}
              />
              {/* 凡例の状態は、面の中心に記号も出す(色だけで区別しない) */}
              {entry ? (
                <text
                  className={styles.faceMark}
                  data-tone={entry.tone}
                  x={points.reduce((sum, p) => sum + p[0], 0) / points.length}
                  y={points.reduce((sum, p) => sum + p[1], 0) / points.length + 4}
                >
                  {entry.mark}
                </text>
              ) : null}
            </g>
          );
        })}
        {edges.map(([a, b]) => {
          const pa = pos(a)!;
          const pb = pos(b)!;
          const key = meshEdgeKey(a, b);
          return (
            <line
              key={key}
              className={styles.edge}
              x1={pa[0]}
              y1={pa[1]}
              x2={pb[0]}
              y2={pb[1]}
              data-sel={s.selEdges.has(key) ? "" : undefined}
              data-seam={seams.has(key) ? "" : undefined}
            />
          );
        })}
        {Object.keys(uvMode ? s.uv : s.verts).map((id) => {
          const p = pos(id);
          if (!p) return null;
          const selected = selVerts.has(id);
          return (
            <g key={id} transform={`translate(${p[0]} ${p[1]})`} className={styles.vert} data-sel={selected ? "" : undefined} data-new={s.fresh.verts.has(id) ? "" : undefined}>
              <circle r={selected ? 5 : 3} />
              {spec.labels ? (
                <text x={7} y={-6} className={styles.vertLabel}>
                  {id}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <ul className={styles.legend} aria-label="図の読み方">
        <li>
          <span className={styles.keySel} aria-hidden="true" /> 選択中
        </li>
        {s.seams.length > 0 ? (
          <li>
            <span className={styles.keySeam} aria-hidden="true" /> 切れ目(シーム)
          </li>
        ) : null}
      </ul>
    </div>
  );
}
