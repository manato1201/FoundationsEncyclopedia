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
} from "./schema";
import { edgeId } from "./schema";

/**
 * 段 i の「積み上がった状態」を計算する純粋関数(描画コンポーネントから使う)。
 * schema.ts の約束: place・state・cells などは前の段を引き継ぎ、focus・highlight・send はその段だけ。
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
    if (i === step) changed.clear();
    for (const [id, value] of Object.entries(s.set ?? {})) {
      if (value === null) delete vars[id];
      else vars[id] = value;
      if (i === step) changed.add(id);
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
    if (t <= b.t) {
      if (mode === "step") return a.v;
      const u = (t - a.t) / (b.t - a.t);
      const w = mode === "ease" ? u * u * (3 - 2 * u) : u;
      return a.v + (b.v - a.v) * w;
    }
  }
  return pts[pts.length - 1].v;
}

export function meshState(spec: MeshSpec, step: number) {
  const verts: Record<string, Vec3> = { ...spec.verts };
  const faces: Record<string, string[]> = { ...(spec.faces ?? {}) };
  const uv: Record<string, [number, number]> = { ...(spec.uv ?? {}) };
  let select: { verts: string[]; edges: [string, string][]; faces: string[] } = { verts: [], edges: [], faces: [] };
  let state: Record<string, string> = {};
  let view: MeshView = spec.view ?? "iso";
  const seams: [string, string][] = [];
  /** この段で足した・動いた頂点と面(現れる動きに使う) */
  const fresh = new Set<string>();
  for (let i = 0; i <= step && i < spec.steps.length; i += 1) {
    const s = spec.steps[i];
    if (i === step) fresh.clear();
    for (const [id, pos] of Object.entries(s.add?.verts ?? {})) {
      verts[id] = pos;
      if (i === step) fresh.add(id);
    }
    for (const [id, list] of Object.entries(s.add?.faces ?? {})) {
      faces[id] = list;
      if (i === step) fresh.add(id);
    }
    Object.assign(uv, s.add?.uv ?? {});
    s.remove?.faces?.forEach((id) => delete faces[id]);
    s.remove?.verts?.forEach((id) => delete verts[id]);
    for (const [id, pos] of Object.entries(s.move ?? {})) {
      verts[id] = pos;
      if (i === step) fresh.add(id);
    }
    if (s.select) select = { verts: s.select.verts ?? [], edges: s.select.edges ?? [], faces: s.select.faces ?? [] };
    state = merge(state, s.state);
    if (s.view) view = s.view;
    s.seams?.forEach((pair) => seams.push(pair));
  }
  return { verts, faces, uv, select, state, view, seams, fresh };
}

/** 面から辺の一覧を作る("a|b" の形、a < b) */
export function meshEdges(faces: Record<string, string[]>, lines: [string, string][] = []): [string, string][] {
  const seen = new Map<string, [string, string]>();
  const add = (a: string, b: string) => {
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (!seen.has(key)) seen.set(key, a < b ? [a, b] : [b, a]);
  };
  for (const list of Object.values(faces)) list.forEach((v, i) => add(v, list[(i + 1) % list.length]));
  lines.forEach(([a, b]) => add(a, b));
  return [...seen.values()];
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
