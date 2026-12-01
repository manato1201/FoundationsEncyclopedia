"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { MeshSpec, MeshView as MeshViewMode, Vec3 } from "@/lib/visual/schema";
import { legendMap, meshEdges, meshState } from "@/lib/visual/state";
import styles from "./MeshView.module.css";

type MeshViewProps = { spec: MeshSpec; step: number; still?: boolean };

/** three.js の 3D は、view: 3d の章を開いたときだけ読み込む(一覧・他の章には入らない) */
const Mesh3D = dynamic(() => import("./Mesh3D").then((m) => m.Mesh3D), { ssr: false });

const W = 440;
const H = 300;
const PAD = 34;

/** 投影(y が上)。iso は (1,1,1) の方向から見た等角投影 */
function project(p: Vec3, view: MeshViewMode): [number, number] {
  const [x, y, z] = p;
  switch (view) {
    case "front":
      return [x, -y];
    case "top":
      return [x, z];
    default:
      return [(x - z) * 0.866, (x + z) * 0.5 - y];
  }
}

/** 奥行き(大きいほど手前)。面を奥から順に描く */
function depth(p: Vec3, view: MeshViewMode): number {
  const [x, y, z] = p;
  if (view === "front") return z;
  if (view === "top") return y;
  return x + y + z;
}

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

export function MeshSvg({ spec, step }: { spec: MeshSpec; step: number }) {
  const s = meshState(spec, step);
  const legend = legendMap(spec);
  const view: MeshViewMode = s.view === "3d" ? "iso" : s.view;
  const uvMode = view === "uv";

  // 縮尺: 全段の頂点(UV なら UV 座標)を集めて決める
  const all: [number, number][] = [];
  for (let i = 0; i < spec.steps.length; i += 1) {
    const si = meshState(spec, i);
    const v = si.view === "3d" ? "iso" : si.view;
    if (v !== view) continue;
    if (uvMode) Object.values(si.uv).forEach(([u, w]) => all.push([u, 1 - w]));
    else Object.values(si.verts).forEach((p) => all.push(project(p, view)));
  }
  if (all.length === 0) all.push([0, 0], [1, 1]);
  const minX = Math.min(...all.map((p) => p[0]));
  const maxX = Math.max(...all.map((p) => p[0]));
  const minY = Math.min(...all.map((p) => p[1]));
  const maxY = Math.max(...all.map((p) => p[1]));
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
    return p ? to(project(p, view)) : null;
  };

  const selVerts = new Set(s.select.verts);
  const selFaces = new Set(s.select.faces);
  const edgeKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const selEdges = new Set(s.select.edges.map(([a, b]) => edgeKey(a, b)));
  const seams = new Set(s.seams.map(([a, b]) => edgeKey(a, b)));

  const faces = Object.entries(s.faces)
    .filter(([, list]) => list.every((v) => pos(v)))
    .map(([id, list]) => ({
      id,
      list,
      z: uvMode ? 0 : list.reduce((sum, v) => sum + depth(s.verts[v], view), 0) / list.length,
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
          const selected = selFaces.has(face.id);
          const tone = selected ? "amber" : entry?.tone;
          const points = face.list.map((v) => pos(v)!.join(",")).join(" ");
          return (
            <polygon
              key={face.id}
              className={styles.face}
              points={points}
              data-tone={tone}
              data-on={tone ? "" : undefined}
              data-new={s.fresh.has(face.id) ? "" : undefined}
            />
          );
        })}
        {edges.map(([a, b]) => {
          const pa = pos(a)!;
          const pb = pos(b)!;
          const key = edgeKey(a, b);
          return (
            <line
              key={key}
              className={styles.edge}
              x1={pa[0]}
              y1={pa[1]}
              x2={pb[0]}
              y2={pb[1]}
              data-sel={selEdges.has(key) ? "" : undefined}
              data-seam={seams.has(key) ? "" : undefined}
            />
          );
        })}
        {Object.keys(uvMode ? s.uv : s.verts).map((id) => {
          const p = pos(id);
          if (!p) return null;
          const selected = selVerts.has(id);
          return (
            <g key={id} transform={`translate(${p[0]} ${p[1]})`} className={styles.vert} data-sel={selected ? "" : undefined} data-new={s.fresh.has(id) ? "" : undefined}>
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
