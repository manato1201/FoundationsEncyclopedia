import type {
  GraphSpec,
  GridSpec,
  Interp,
  LegendItem,
  MeshSpec,
  MeshView,
  NodesSpec,
  SequenceSpec,
  TimelineKey,
  TimelineSpec,
  Tone,
  TiersSpec,
  TraceSpec,
  TreeSpec,
  Vec3,
  VisualSpec,
  ZonesSpec,
  BarsSpec,
} from "./schema.ts";
import { edgeId, meshEdgeKey } from "./schema.ts";

/**
 * 段 i の「積み上がった状態」を計算する純粋関数(描画コンポーネントから使う)。
 * schema.ts の約束: place・state・cells などは前の段を引き継ぎ、focus・highlight・send はその段だけ。
 *
 * scripts/verify-visual-state.mjs が Node の型除去で直接読む(schema.ts と同じく、型注釈以外の TS 構文を使わない。
 * import は拡張子つき)。
 */

/** 凡例キーに色を割り当てる順(gray は明示したときだけ) */
const TONE_ORDER: Tone[] = ["blue", "green", "amber", "pink", "violet", "cyan"];

export interface LegendEntry {
  key: string;
  label: string;
  tone: Tone;
  mark: string;
}

export function resolveLegend(legend: LegendItem[] | undefined): LegendEntry[] {
  return (legend ?? []).map((item, index) => ({
    key: item.key,
    label: item.label,
    tone: item.tone ?? TONE_ORDER[index % TONE_ORDER.length],
    mark: item.mark ?? Array.from(item.label)[0] ?? "",
  }));
}

export function legendMap(spec: VisualSpec): Map<string, LegendEntry> {
  return new Map(resolveLegend(spec.legend).map((entry) => [entry.key, entry]));
}

/** 並び順で色を決めるとき(tiers の箱など) */
export function toneAt(index: number): Tone {
  return TONE_ORDER[index % TONE_ORDER.length];
}

function merge<T>(
  base: Record<string, T>,
  patch: Record<string, T> | undefined,
): Record<string, T> {
  return patch ? { ...base, ...patch } : base;
}

export function zonesState(spec: ZonesSpec, step: number) {
  let place: Record<string, string | null> = {};
  let state: Record<string, string> = {};
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    place = merge(place, spec.steps[i].place);
    state = merge(state, spec.steps[i].state);
  }
  const current = spec.steps[step];
  return {
    place,
    state,
    highlight: new Set(current?.highlight ?? []),
    zoneFocus: new Set(current?.zoneFocus ?? []),
  };
}

export function tiersState(spec: TiersSpec, step: number) {
  const revealed = new Set<string>();
  const gaps = new Set<string>();
  let state: Record<string, string> = {};
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    // 最初の段で reveal を書かなければ、全部を見せる
    if (i === 0 && s.reveal === undefined)
      spec.tiers.forEach((tier) => revealed.add(tier.id));
    s.reveal?.forEach((id) => revealed.add(id));
    s.gaps?.forEach((id) => gaps.add(id));
    state = merge(state, s.state);
  }
  return {
    revealed,
    gaps,
    state,
    focus: new Set(spec.steps[step]?.focus ?? []),
  };
}

export function gridState(spec: GridSpec, step: number) {
  let cells: Record<string, string> = {};
  let values: Record<string, string> = {};
  spec.initial?.forEach((row, r) =>
    row.forEach((value, c) => {
      if (value !== "" && value !== null && value !== undefined)
        values[`${r},${c}`] = String(value);
    }),
  );
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    if (s.clear) {
      cells = {};
      values = {};
    }
    cells = merge(cells, s.cells);
    values = merge(values, s.values);
  }
  return { cells, values, focus: new Set(spec.steps[step]?.focus ?? []) };
}

export function sequenceState(spec: SequenceSpec, step: number) {
  /** 全段を通した送信の順(行の並び。先の段の行も場所だけ取っておき、レイアウトを動かさない) */
  const order: { id: string; step: number }[] = [];
  spec.steps.forEach((s, index) =>
    s.send?.forEach((id) => order.push({ id, step: index })),
  );
  let state: Record<string, string> = {};
  for (let i = 0; i <= step && i < spec.steps.length; i += 1)
    state = merge(state, spec.steps[i].state);
  return { order, state };
}

export function graphState(spec: GraphSpec, step: number) {
  let nodes: Record<string, string> = {};
  let edges: Record<string, string> = {};
  let notes: Record<string, string> = {};
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    nodes = merge(nodes, s.nodes);
    edges = merge(edges, s.edges);
    notes = merge(notes, s.notes);
  }
  return {
    nodes,
    edges,
    notes,
    focus: new Set(spec.steps[step]?.focus ?? []),
    edgeId,
  };
}

export function traceState(spec: TraceSpec, step: number) {
  const vars: Record<string, string> = {};
  let stack: { fn: string; note?: string }[] = [];
  const output: string[] = [];
  /** この段で値が変わった変数 */
  const changed = new Set<string>();
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    for (const [id, value] of Object.entries(s.set ?? {})) {
      // 同じ値を書き直しただけの変数は「変わった」にしない
      if (i === step && (value ?? undefined) !== vars[id]) changed.add(id);
      if (value === null) delete vars[id];
      else vars[id] = value;
    }
    if (s.stack) stack = s.stack;
    if (s.output !== undefined) output.push(...s.output.split("\n"));
  }
  const current = spec.steps[step];
  const lastOutput = current?.output !== undefined ? current.output.split("\n").length : 0;
  return { line: current?.line, vars, stack, output, lastOutput, changed };
}

export function nodesState(spec: NodesSpec, step: number) {
  const shown = new Set<string>();
  const connected = new Set<string>();
  const anyConnect = spec.steps.some((s) => s.connect !== undefined);
  if (!anyConnect) spec.edges.forEach((edge) => connected.add(edge.id));
  let state: Record<string, string> = {};
  let values: Record<string, string> = {};
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    if (i === 0 && s.show === undefined) spec.nodes.forEach((node) => shown.add(node.id));
    s.show?.forEach((id) => shown.add(id));
    s.connect?.forEach((id) => connected.add(id));
    s.disconnect?.forEach((id) => connected.delete(id));
    state = merge(state, s.state);
    values = merge(values, s.values);
  }
  const current = spec.steps[step];
  return {
    shown,
    connected,
    state,
    values,
    flow: new Set(current?.flow ?? []),
    focus: new Set(current?.focus ?? []),
  };
}

export function timelineState(spec: TimelineSpec, step: number) {
  const keys: Record<string, TimelineKey[]> = {};
  const interp: Record<string, Interp> = {};
  const revealed = new Set<string>();
  let playhead: number | undefined;
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    Object.assign(keys, s.keys ?? {});
    Object.assign(interp, s.interp ?? {});
    s.reveal?.forEach((id) => revealed.add(id));
    if (s.playhead !== undefined) playhead = s.playhead;
  }
  return { keys, interp, revealed, playhead, focus: new Set(spec.steps[step]?.focus ?? []) };
}

/** 補間した値(キーの間)。ease は smoothstep */
export function interpolate(keys: TimelineKey[], t: number, mode: Interp): number | undefined {
  const pts = keys.filter((key) => key.v !== undefined) as { t: number; v: number }[];
  if (pts.length === 0) return undefined;
  if (t <= pts[0].t) return pts[0].v;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    // ちょうどキーの時刻では、そのキーの値(step でも前のキーの値にしない)
    if (t < b.t) {
      if (mode === "step") return a.v;
      const u = (t - a.t) / (b.t - a.t);
      const w = mode === "ease" ? u * u * (3 - 2 * u) : u;
      return a.v + (b.v - a.v) * w;
    }
  }
  return pts[pts.length - 1].v;
}

/**
 * カーブの折れ線の点([t, v])。キーの点を必ず通る(◆ と線がずれない)。
 * linear はキーを直線で結び、step は次のキーの時刻まで値を保ってから縦に跳ね、ease はキーの間を細かく刻む。
 */
export function curvePoints(keys: TimelineKey[], mode: Interp, samples = 16): [number, number][] {
  const pts = keys.filter((key) => key.v !== undefined) as { t: number; v: number }[];
  if (pts.length === 0) return [];
  const out: [number, number][] = [[pts[0].t, pts[0].v]];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    if (mode === "step") out.push([b.t, a.v]);
    else if (mode === "ease") {
      for (let k = 1; k < samples; k += 1) {
        const t = a.t + ((b.t - a.t) * k) / samples;
        out.push([t, interpolate(pts, t, mode) as number]);
      }
    }
    out.push([b.t, b.v]);
  }
  return out;
}

export function meshState(spec: MeshSpec, step: number) {
  const verts: Record<string, Vec3> = { ...spec.verts };
  const faces: Record<string, string[]> = { ...(spec.faces ?? {}) };
  const uv: Record<string, [number, number]> = { ...(spec.uv ?? {}) };
  let select: { verts: string[]; edges: [string, string][]; faces: string[] } = { verts: [], edges: [], faces: [] };
  let state: Record<string, string> = {};
  let view: MeshView = spec.view ?? "iso";
  const seams: [string, string][] = [];
  /** この段で足した・動いた頂点と、足した面(現れる動きに使う。頂点と面の id は別の名前空間) */
  const fresh = { verts: new Set<string>(), faces: new Set<string>() };
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    const now = i === step;
    for (const [id, pos] of Object.entries(s.add?.verts ?? {})) {
      verts[id] = pos;
      if (now) fresh.verts.add(id);
    }
    for (const [id, list] of Object.entries(s.add?.faces ?? {})) {
      faces[id] = list;
      if (now) fresh.faces.add(id);
    }
    Object.assign(uv, s.add?.uv ?? {});
    s.remove?.faces?.forEach((id) => delete faces[id]);
    // 消した頂点は UV の展開図からも消す(残すと UV 表示で幽霊の点になる)
    s.remove?.verts?.forEach((id) => {
      delete verts[id];
      delete uv[id];
    });
    for (const [id, pos] of Object.entries(s.move ?? {})) {
      verts[id] = pos;
      if (now) fresh.verts.add(id);
    }
    if (s.select) select = { verts: s.select.verts ?? [], edges: s.select.edges ?? [], faces: s.select.faces ?? [] };
    state = merge(state, s.state);
    if (s.view) view = s.view;
    s.seams?.forEach((pair) => seams.push(pair));
  }
  /** 選択中の辺(書いた辺+選択中の面の周りの辺。面を選ぶとその輪郭が光る) */
  const selEdges = new Set(select.edges.map(([a, b]) => meshEdgeKey(a, b)));
  for (const id of select.faces) {
    const list = faces[id];
    list?.forEach((v, i) => selEdges.add(meshEdgeKey(v, list[(i + 1) % list.length])));
  }
  return { verts, faces, uv, select, selEdges, state, view, seams, fresh };
}

/** 2D の見せ方への投影(y が下向きの画面座標)。iso は (1,1,1) の方向から見た等角投影 */
export function meshProject(p: Vec3, view: MeshView): [number, number] {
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

/** 奥行き(大きいほど手前)。面を奥から順に描くのに使う */
export function meshDepth(p: Vec3, view: MeshView): number {
  const [x, y, z] = p;
  if (view === "front") return z;
  if (view === "top") return y;
  return x + y + z;
}

/**
 * 見せ方 view の縮尺を決める範囲(全段を通して同じ。段で図の大きさが変わらない)。
 * view の段の頂点(uv なら UV 座標。上下を反転)を集める。uv では 0〜1 の枠も必ず入れる(枠が図の外にはみ出さない)。
 */
export function meshBounds(spec: MeshSpec, view: Exclude<MeshView, "3d">) {
  const all: [number, number][] = view === "uv" ? [[0, 0], [1, 1]] : [];
  for (let i = 0; i < spec.steps.length; i += 1) {
    const s = meshState(spec, i);
    if ((s.view === "3d" ? "iso" : s.view) !== view) continue;
    if (view === "uv") Object.values(s.uv).forEach(([u, v]) => all.push([u, 1 - v]));
    else Object.values(s.verts).forEach((p) => all.push(meshProject(p, view)));
  }
  if (all.length === 0) all.push([0, 0], [1, 1]);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}

export function treeState(spec: TreeSpec, step: number) {
  const parent: Record<string, string | null> = {};
  spec.items.forEach((item) => (parent[item.id] = item.parent ?? null));
  let order = spec.items.map((item) => item.id);
  let enabled: Record<string, boolean> = {};
  let state: Record<string, string> = {};
  let values: Record<string, string> = {};
  let result: string | undefined;
  const revealed = new Set(spec.items.filter((item) => !item.hidden).map((item) => item.id));
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    Object.assign(parent, s.parent ?? {});
    if (s.order) order = s.order;
    enabled = merge(enabled, s.enabled);
    state = merge(state, s.state);
    values = merge(values, s.values);
    s.reveal?.forEach((id) => revealed.add(id));
    if (s.result !== undefined) result = s.result;
  }
  const current = spec.steps[step];
  return {
    parent,
    order,
    enabled,
    state,
    values,
    result,
    revealed,
    run: current?.run ?? [],
    loop: new Set(current?.loop ?? []),
    focus: new Set(current?.focus ?? []),
  };
}

/** 動きを減らす設定(OS 設定または画面のスイッチ)か。WAAPI で動かす前に確かめる */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.getAttribute("data-motion") === "reduce"
  );
}

export function barsState(spec: BarsSpec, step: number) {
  let values: Record<string, number> = {};
  let labels: Record<string, string> = {};
  let state: Record<string, string> = {};
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    values = merge(values, spec.steps[i].values);
    labels = merge(labels, spec.steps[i].labels);
    state = merge(state, spec.steps[i].state);
  }
  return { values, labels, state, focus: new Set(spec.steps[step]?.focus ?? []) };
}
