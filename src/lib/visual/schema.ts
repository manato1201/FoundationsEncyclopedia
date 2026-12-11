/**
 * 章の図(frontmatter `visual:`)のデータの形と検証。
 *
 * 12 の型(kind)の判別共用体(2026-12-01 に trace・nodes・timeline・mesh・tree、2026-12-12 に bars を追加)。どの型も `steps` を持ち、**段の数・順は章の `operationSteps` と同じ**。
 * 段の状態は「前の段からの差分」で書く(place・state・cells などは前の段の値を引き継ぎ、書いたキーだけ上書きする)。
 * 例外: `focus`・`highlight`・`send` など「いまの段だけ」の指定は引き継がない。
 *
 * このファイルは scripts/verify-visuals.mjs から Node の型除去で直接読む。
 * 型注釈以外の TS 構文(enum・namespace・パラメータプロパティ・import の別名 `@/`)を使わないこと。
 * 書き方のガイド: docs/reference/visual-authoring.md
 */

/** 色の名前(凡例・列・段の色)。実際の色は VisualFrame.module.css の --vz-* がテーマごとに決める */
export type Tone = "blue" | "green" | "amber" | "pink" | "violet" | "cyan" | "gray";
export const TONES: readonly Tone[] = ["blue", "green", "amber", "pink", "violet", "cyan", "gray"];

/** 評価記号: good = ○ 得意 / fair = △ 条件つき / poor = × 苦手 */
export type Mark = "good" | "fair" | "poor";
export const MARKS: readonly Mark[] = ["good", "fair", "poor"];

export interface LegendItem {
  key: string;
  label: string;
  /** 省略時は凡例の並び順で色を割り当てる */
  tone?: Tone;
  /** 箱・チップに添える 1〜2 文字の記号(色だけで区別しないため)。省略時は label の 1 文字目 */
  mark?: string;
}

/** 最後の段で出すまとめ。一言(文字列)か比較表。表のセルは先頭に ○ △ × を置くと評価記号として描く */
export type VisualSummary =
  | string
  | {
      title?: string;
      columns: string[];
      rows: { label: string; cells: string[] }[];
      note?: string;
    };

/** どの型の段にも書ける共通項目 */
export interface StepBase {
  /** 進み具合の帯に出す短い名前(省略時は番号だけ+手順名の省略表示) */
  short?: string;
  /** 段の結論の一言。先頭に ○ △ × を置くと評価記号として描く */
  verdict?: string;
  /** 図の右上の大きな数(「~100倍」など)。数値は広く知られた桁の目安だけ */
  callout?: { value: string; label?: string };
}

interface SpecBase {
  /** 英字の小ラベル。省略時はカテゴリ/サブカテゴリの英字表記 */
  eyebrow?: string;
  /** 図の問いかけ(副題) */
  question: string;
  legend?: LegendItem[];
  summary?: VisualSummary;
  /** true で「数値は目安」を出す。文字列ならその文言で出す */
  approx?: boolean | string;
}

// ---- zones: 名前つきの場所の間を、もの(ファイル・データ・リクエスト)が移動する ----
export interface ZonesStep extends StepBase {
  /** もの id → 場所 id。null でその段から消す。前の段を引き継ぐ */
  place?: Record<string, string | null>;
  /** もの id → 凡例キー。前の段を引き継ぐ */
  state?: Record<string, string>;
  /** いまの段で強調するもの(引き継がない) */
  highlight?: string[];
  /** いまの段で強調する場所(引き継がない) */
  zoneFocus?: string[];
}
export interface ZonesSpec extends SpecBase {
  kind: "zones";
  zones: { id: string; label: string; note?: string }[];
  /** 場所の間に矢印(→)を描くか。既定は true。流れの順がない場所(スタックとヒープなど)は false */
  arrows?: boolean;
  items: { id: string; label: string }[];
  steps: ZonesStep[];
}

// ---- tiers: 階層を上から並べ、各段に数値の棒・補足・段の間の断層 ----
export interface TiersStep extends StepBase {
  /** この段から見せる階層 id(前の段を引き継いで追加)。最初の段で省略すると全部を見せる */
  reveal?: string[];
  /** いまの段で強調する階層(引き継がない) */
  focus?: string[];
  /** この段から見せる断層の id(引き継いで追加) */
  gaps?: string[];
  /** 階層 id → 凡例キー(引き継ぐ)。ヒット/ミスなどの状態 */
  state?: Record<string, string>;
}
export interface TiersSpec extends SpecBase {
  kind: "tiers";
  /** 棒の目盛り。ticks は左から等間隔に並べる目盛りの名前(対数目盛のときは ns・µs・ms・s など) */
  scale: { label: string; ticks?: string[] };
  /** 数値の列の見出し(value・extra) */
  columns?: { value?: string; extra?: string };
  tiers: {
    id: string;
    label: string;
    /** 箱の色(凡例キー)。省略時は並び順の色 */
    key?: string;
    /** 棒の長さ 0〜100(目盛りに合わせて書き手が決める。対数目盛なら桁の位置) */
    bar: number;
    /** 棒の横の数値(「~1ns」) */
    value?: string;
    /** 補足の数値(容量など) */
    extra?: string;
  }[];
  /** 段の間の断層の注記。after の階層の下に出す */
  gaps?: { id: string; after: string; label: string }[];
  steps: TiersStep[];
}

// ---- compare: 2〜4 列の横並びパネル。各パネルに小さなマス+段ごとの評価記号と一言 ----
export type FillOrder = "row" | "all" | "diagonal";
export const FILL_ORDERS: readonly FillOrder[] = ["row", "all", "diagonal"];
export interface CompareCell {
  /** 点灯するマスの数(0〜units.count) */
  lit?: number;
  /** 点灯の順(row = 1 つずつ順に / all = 一斉に / diagonal = 斜めの波)。動きを減らす設定では最終状態だけ */
  order?: FillOrder;
  mark?: Mark;
  text?: string;
  /** 小さな補足(「~100ns」など) */
  note?: string;
}
export interface CompareStep extends StepBase {
  /** 列 id → その段のパネルの状態(引き継がない。書かない列は空の状態) */
  cells?: Record<string, CompareCell>;
}
export interface CompareSpec extends SpecBase {
  kind: "compare";
  columns: {
    id: string;
    label: string;
    /** パネル右上の英字の札(「CACHE」など) */
    tag?: string;
    tone?: Tone;
    /** パネルの小さな図(マス)の数と列数 */
    units: { count: number; cols?: number; label?: string };
  }[];
  steps: CompareStep[];
}

// ---- grid: マス(行列・表・バケット)が段ごとに埋まる/光る/走査される ----
export interface GridStep extends StepBase {
  /** "行,列"(0 始まり)→ 凡例キー。前の段を引き継ぐ */
  cells?: Record<string, string>;
  /** "行,列" → マスの文字。前の段を引き継ぐ */
  values?: Record<string, string>;
  /** いまの段で枠を付けるマス(引き継がない) */
  focus?: string[];
  /** true でこの段の前に cells・values を空に戻す */
  clear?: boolean;
}
export interface GridSpec extends SpecBase {
  kind: "grid";
  rows: string[];
  cols: string[];
  rowLabel?: string;
  colLabel?: string;
  /** 最初からマスに入っている文字(rows × cols) */
  initial?: string[][];
  steps: GridStep[];
}

// ---- sequence: 縦の登場者の列の間をメッセージが行き来する ----
export interface SequenceStep extends StepBase {
  /** この段で送るメッセージ id(前の段までのものは薄く残る) */
  send?: string[];
  /** 登場者 id → 凡例キー(引き継ぐ。「共通鍵を持つ」など) */
  state?: Record<string, string>;
}
export interface SequenceSpec extends SpecBase {
  kind: "sequence";
  actors: { id: string; label: string; note?: string }[];
  /** from と to が同じなら、その登場者の中での処理(自己メッセージ) */
  messages: { id: string; from: string; to: string; label: string; note?: string; key?: string }[];
  steps: SequenceStep[];
}

// ---- graph: ノードとエッジ。段ごとに訪問・経路・強調が進む ----
export interface GraphStep extends StepBase {
  /** ノード id → 凡例キー(引き継ぐ) */
  nodes?: Record<string, string>;
  /** エッジ id → 凡例キー(引き継ぐ)。エッジ id の既定は "from>to" */
  edges?: Record<string, string>;
  /** ノード id → ノードの下の小さな文字(距離など。引き継ぐ) */
  notes?: Record<string, string>;
  /** いまの段で強調するノード(引き継がない) */
  focus?: string[];
}
export interface GraphSpec extends SpecBase {
  kind: "graph";
  directed?: boolean;
  /** x・y は 0〜100(左上が 0) */
  /** hidden: true は、状態(steps の nodes)が付く段まで隠す(まだ無いコミット・まだ作っていないものなど) */
  nodes: { id: string; label: string; x: number; y: number; hidden?: boolean }[];
  /** hidden: true は、状態(steps の edges)が付く段まで隠す。隠れたノードにつながるエッジも隠れる */
  edges: { id?: string; from: string; to: string; label?: string; hidden?: boolean }[];
  steps: GraphStep[];
}

// ---- trace: コードの実行中の行が光り、横の変数(とスタック・出力)が変わる(言語の章) ----
export type TracePane = "vars" | "stack" | "output";
export const TRACE_PANES: readonly TracePane[] = ["vars", "stack", "output"];
export interface TraceStep extends StepBase {
  /** いま実行している行(1 始まり。引き継がない。省略時は行を光らせない) */
  line?: number;
  /** 変数 id → 値の文字(引き継ぐ)。null でその変数を消す(スコープを抜けた) */
  set?: Record<string, string | null>;
  /** 呼び出しのスタック(上が今の関数)。書いた段で置き換え、書かない段は引き継ぐ */
  stack?: { fn: string; note?: string }[];
  /** この段で出力に足す行(前の段までの出力は残る) */
  output?: string;
}
export interface TraceSpec extends SpecBase {
  kind: "trace";
  /** 言語の名前(表示用。python・typescript・rust など) */
  language: string;
  /** コード(30 行まで) */
  code: string;
  vars: { id: string; label: string }[];
  /** 右側に出す欄。既定は ["vars"](出力のある段があれば output も) */
  panes?: TracePane[];
  steps: TraceStep[];
}

// ---- nodes: 左から右へ並んだノード(入出力のポート付き)と線。値が線の上を流れる ----
export interface NodesStep extends StepBase {
  /** この段から見せるノード(引き継いで追加)。最初の段で省略すると全部を見せる */
  show?: string[];
  /** この段でつなぐ線(引き継いで追加)。どの段にも connect がなければ、線は最初から全部つながっている */
  connect?: string[];
  /** この段で外す線(引き継ぐ) */
  disconnect?: string[];
  /** この段で値が流れる線(引き継がない) */
  flow?: string[];
  /** ノード id → 凡例キー(引き継ぐ) */
  state?: Record<string, string>;
  /** "ノード.ポート" → ポートの横の値(引き継ぐ) */
  values?: Record<string, string>;
  /** いまの段で強調するノード(引き継がない) */
  focus?: string[];
}
export interface NodesSpec extends SpecBase {
  kind: "nodes";
  nodes: {
    id: string;
    label: string;
    /** 左から何列目か(0 始まり) */
    col: number;
    /** 列の中の並び(0 始まり。省略時は書いた順) */
    row?: number;
    tone?: Tone;
    /** ノードの種類の小さな札(「SHADER」「EVENT」など) */
    tag?: string;
    inputs?: string[];
    outputs?: string[];
  }[];
  /** from は "ノード.出力ポート"、to は "ノード.入力ポート" */
  edges: { id: string; from: string; to: string; label?: string }[];
  steps: NodesStep[];
}

// ---- timeline: 横軸が時間。トラックにキーフレーム・再生位置・補間のカーブ・イベント・区間 ----
export type Interp = "linear" | "step" | "ease";
export const INTERPS: readonly Interp[] = ["linear", "step", "ease"];
export interface TimelineKey {
  t: number;
  /** 値(カーブのあるトラックだけ。range の中) */
  v?: number;
  label?: string;
}
export interface TimelineStep extends StepBase {
  /** トラック id → そのトラックのキーの一覧(書いたトラックだけ置き換え、他は引き継ぐ) */
  keys?: Record<string, TimelineKey[]>;
  /** 再生位置(引き継ぐ) */
  playhead?: number;
  /** トラック id → 補間(引き継ぐ。既定は linear) */
  interp?: Record<string, Interp>;
  /** この段から見せるイベント・区間(hidden: true のもの。引き継いで追加) */
  reveal?: string[];
  /** いまの段で強調するイベント・区間・トラック(引き継がない) */
  focus?: string[];
}
export interface TimelineSpec extends SpecBase {
  kind: "timeline";
  duration: number;
  /** 時間の単位(「フレーム」「秒」など) */
  unit?: string;
  /** 目盛りの間隔(省略時は duration を 4 等分) */
  tick?: number;
  tracks: { id: string; label: string; curve?: boolean; range?: [number, number]; tone?: Tone }[];
  events?: { id: string; t: number; label: string; track?: string; hidden?: boolean }[];
  spans?: { id: string; from: number; to: number; label: string; track?: string; tone?: Tone; hidden?: boolean }[];
  steps: TimelineStep[];
}

// ---- mesh: 頂点・辺・面の線画(等角投影・正面・上面・UV の展開図)。3D(three.js)も選べる ----
export type MeshView = "iso" | "front" | "top" | "uv" | "3d";
export const MESH_VIEWS: readonly MeshView[] = ["iso", "front", "top", "uv", "3d"];
export type Vec3 = [number, number, number];
export interface MeshSelect {
  verts?: string[];
  /** 辺は [頂点, 頂点] */
  edges?: [string, string][];
  faces?: string[];
}
export interface MeshStep extends StepBase {
  add?: { verts?: Record<string, Vec3>; faces?: Record<string, string[]>; uv?: Record<string, [number, number]> };
  remove?: { verts?: string[]; faces?: string[] };
  /** 頂点 id → 新しい位置(引き継ぐ) */
  move?: Record<string, Vec3>;
  /** 選択(引き継ぐ。{} で選択を外す) */
  select?: MeshSelect;
  /** 面 id → 凡例キー(引き継ぐ) */
  state?: Record<string, string>;
  /** この段から見せ方を変える(引き継ぐ。iso と uv の切り替えなど) */
  view?: MeshView;
  /** この段から足す切れ目(UV の seam。引き継いで追加) */
  seams?: [string, string][];
}
export interface MeshSpec extends SpecBase {
  kind: "mesh";
  /** 最初の見せ方(既定は iso) */
  view?: MeshView;
  verts: Record<string, Vec3>;
  faces?: Record<string, string[]>;
  /** 面に含まれない線(カーブ・骨など) */
  lines?: [string, string][];
  /** UV の展開図での位置(0〜1) */
  uv?: Record<string, [number, number]>;
  /** 頂点の名前を出すか(既定 false。少ないときだけ) */
  labels?: boolean;
  steps: MeshStep[];
}

// ---- tree: 親子の木(mode: tree)/上から順に評価される積み重ね(mode: stack) ----
export type TreeMode = "tree" | "stack";
export const TREE_MODES: readonly TreeMode[] = ["tree", "stack"];
export interface TreeStep extends StepBase {
  /** 項目 id → 新しい親(null で一番上。引き継ぐ) */
  parent?: Record<string, string | null>;
  /** stack: 上からの並び(全項目の並べ替え。引き継ぐ) */
  order?: string[];
  /** 項目 id → 有効/無効(引き継ぐ。無効は薄く・取り消し線) */
  enabled?: Record<string, boolean>;
  /** 項目 id → 凡例キー(引き継ぐ) */
  state?: Record<string, string>;
  /** 項目 id → 値の欄(位置・回数など。引き継ぐ) */
  values?: Record<string, string>;
  /** この段から見せる項目(hidden: true のもの。引き継いで追加) */
  reveal?: string[];
  /** この段で順に実行・評価される項目(引き継がない。番号と矢印で順を出す) */
  run?: string[];
  /** この段で繰り返される項目(引き継がない。↻ を出す) */
  loop?: string[];
  /** いまの段で強調する項目(引き継がない) */
  focus?: string[];
  /** stack: 積み重ねの結果の一言(引き継ぐ) */
  result?: string;
}
export interface TreeSpec extends SpecBase {
  kind: "tree";
  mode: TreeMode;
  items: { id: string; label: string; parent?: string; note?: string; tag?: string; hidden?: boolean }[];
  /** 値の欄の見出し(values を使うとき) */
  valueLabel?: string;
  steps: TreeStep[];
}

// ---- bars: 量の棒が段ごとに伸び縮みする(計算量・件数・割合・使用量) ----
export interface BarsStep extends StepBase {
  /** 棒 id → 値(0〜max)。前の段を引き継ぐ */
  values?: Record<string, number>;
  /** 棒 id → 値の表示文字列(省略時は値+unit)。前の段を引き継ぐ */
  labels?: Record<string, string>;
  /** 棒 id → 凡例キー。前の段を引き継ぐ */
  state?: Record<string, string>;
  /** いまの段で強調する棒(引き継がない) */
  focus?: string[];
}
export interface BarsSpec extends SpecBase {
  kind: "bars";
  /** 棒の最大値(目盛りの右端)。省略時は 100 */
  max?: number;
  /** 値の単位(「回」「%」「MB」など) */
  unit?: string;
  /** 目盛りの名前(「処理した件数」など) */
  scaleLabel?: string;
  bars: { id: string; label: string; tone?: Tone }[];
  steps: BarsStep[];
}

export type VisualSpec =
  | ZonesSpec
  | TiersSpec
  | CompareSpec
  | GridSpec
  | SequenceSpec
  | GraphSpec
  | TraceSpec
  | NodesSpec
  | TimelineSpec
  | MeshSpec
  | TreeSpec
  | BarsSpec;
export type VisualKind = VisualSpec["kind"];
export const VISUAL_KINDS: readonly VisualKind[] = ["zones", "tiers", "compare", "grid", "sequence", "graph", "trace", "nodes", "timeline", "mesh", "tree", "bars"];

/** エッジの id(省略時は "from>to") */
export function edgeId(edge: { id?: string; from: string; to: string }): string {
  return edge.id ?? `${edge.from}>${edge.to}`;
}

/** "○ 得意" → { mark: "good", text: "得意" }。記号がなければ mark は undefined */
export function splitMark(text: string): { mark?: Mark; text: string } {
  const trimmed = text.trimStart();
  const head = trimmed.charAt(0);
  const mark: Mark | undefined = head === "○" || head === "◎" ? "good" : head === "△" ? "fair" : head === "×" || head === "✕" ? "poor" : undefined;
  return mark ? { mark, text: trimmed.slice(1).trimStart() } : { text };
}

/** trace のコードの行(末尾の空行は数えない。検証の行数と画面の行番号で同じ数え方にする) */
export function codeLines(code: string): string[] {
  return code.replace(/\n+$/, "").split("\n");
}

/** nodes の "node.port" を分ける(ポート名に . を含めてよい: 最初の . で分ける)。形が違えば null */
export function splitPort(ref: unknown): [string, string] | null {
  if (typeof ref !== "string") return null;
  const dot = ref.indexOf(".");
  if (dot <= 0 || dot === ref.length - 1) return null;
  return [ref.slice(0, dot), ref.slice(dot + 1)];
}

/** mesh の辺のキー("a|b"、a < b。向きを問わず同じ辺は同じキー) */
export function meshEdgeKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/** mesh の面(と面に含まれない線)から、重複のない辺の一覧を作る([a, b]、a < b) */
export function meshEdges(faces: Record<string, string[]>, lines: [string, string][] = []): [string, string][] {
  const seen = new Map<string, [string, string]>();
  const add = (a: string, b: string) => {
    const key = meshEdgeKey(a, b);
    if (!seen.has(key)) seen.set(key, a < b ? [a, b] : [b, a]);
  };
  for (const list of Object.values(faces)) list.forEach((v, i) => add(v, list[(i + 1) % list.length]));
  lines.forEach(([a, b]) => add(a, b));
  return [...seen.values()];
}

// ------------------------------------------------------------------
// 検証
// ------------------------------------------------------------------

type Obj = Record<string, unknown>;

function isObj(value: unknown): value is Obj {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isStr(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}
function isNum(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** id の一覧を読み、重複・空を報告する */
function collectIds(list: unknown, where: string, errors: string[]): Set<string> {
  const ids = new Set<string>();
  if (!Array.isArray(list) || list.length === 0) {
    errors.push(`${where} が空か配列でない`);
    return ids;
  }
  list.forEach((item, index) => {
    if (!isObj(item) || !isStr(item.id)) {
      errors.push(`${where}[${index}] に id がない`);
      return;
    }
    if (!isStr(item.label)) errors.push(`${where}[${index}](${item.id}) に label がない`);
    if (ids.has(item.id)) errors.push(`${where} の id「${item.id}」が重複している`);
    ids.add(item.id);
  });
  return ids;
}

function checkRef(id: unknown, ids: Set<string>, what: string, where: string, errors: string[]) {
  if (!isStr(id) || !ids.has(id)) errors.push(`${where}: 未定義の ${what}「${String(id)}」`);
}

function checkRefList(list: unknown, ids: Set<string>, what: string, where: string, errors: string[]) {
  if (list === undefined) return;
  if (!Array.isArray(list)) {
    errors.push(`${where} は配列で書く`);
    return;
  }
  for (const id of list) checkRef(id, ids, what, where, errors);
}

function checkRecord(
  record: unknown,
  keyIds: Set<string> | null,
  keyWhat: string,
  where: string,
  errors: string[],
  value: (value: unknown, key: string) => void,
) {
  if (record === undefined) return;
  if (!isObj(record)) {
    errors.push(`${where} は「キー: 値」の形で書く`);
    return;
  }
  for (const [key, val] of Object.entries(record)) {
    if (keyIds && !keyIds.has(key)) errors.push(`${where}: 未定義の ${keyWhat}「${key}」`);
    value(val, key);
  }
}

function checkTone(tone: unknown, where: string, errors: string[]) {
  if (tone !== undefined && !(TONES as readonly unknown[]).includes(tone)) errors.push(`${where}「${String(tone)}」は ${TONES.join(" / ")} のどれか`);
}

function legendKeyChecker(legend: Set<string>, where: string, errors: string[]) {
  return (value: unknown) => {
    if (!isStr(value) || !legend.has(value)) errors.push(`${where}: 凡例にないキー「${String(value)}」`);
  };
}

function checkStepBase(step: Obj, where: string, errors: string[]) {
  if (step.short !== undefined && !isStr(step.short)) errors.push(`${where}.short は文字列で書く`);
  if (step.verdict !== undefined && !isStr(step.verdict)) errors.push(`${where}.verdict は文字列で書く`);
  if (step.callout !== undefined && (!isObj(step.callout) || !isStr(step.callout.value))) {
    errors.push(`${where}.callout には value(文字列)が要る`);
  }
}

function checkSummary(summary: unknown, errors: string[]) {
  if (summary === undefined || isStr(summary)) return;
  if (!isObj(summary) || !Array.isArray(summary.columns) || !Array.isArray(summary.rows)) {
    errors.push("summary は文字列か { columns, rows } で書く");
    return;
  }
  const width = summary.columns.length;
  summary.rows.forEach((row, index) => {
    if (!isObj(row) || !isStr(row.label) || !Array.isArray(row.cells)) {
      errors.push(`summary.rows[${index}] に label と cells が要る`);
    } else if (row.cells.length !== width) {
      errors.push(`summary.rows[${index}] のセルの数(${row.cells.length})が columns の数(${width})と違う`);
    }
  });
}

/** "r,c" が rows × cols の範囲内か */
function checkCellAddress(address: string, rows: number, cols: number, where: string, errors: string[]) {
  const match = /^(\d+),(\d+)$/.exec(address);
  if (!match) {
    errors.push(`${where}: マスの番地「${address}」は "行,列"(0 始まりの数)で書く`);
    return;
  }
  const r = Number(match[1]);
  const c = Number(match[2]);
  if (r >= rows || c >= cols) errors.push(`${where}: マス「${address}」が表の範囲(${rows} 行 × ${cols} 列)の外`);
}

/**
 * `visual` を検証し、問題の一覧(日本語)を返す。空配列なら描画してよい。
 * stepCount は章の operationSteps の数(段の数はこれと同じでなければならない)。
 * 画面側は、エラーがあれば図を出さず手順トラックへフォールバックする。
 */
export function validateVisual(spec: unknown, stepCount: number): string[] {
  const errors: string[] = [];
  if (!isObj(spec)) return ["visual が「キー: 値」の形でない"];
  const kind = spec.kind;
  if (!isStr(kind) || !(VISUAL_KINDS as readonly string[]).includes(kind)) {
    return [`kind「${String(kind)}」は ${VISUAL_KINDS.join(" / ")} のどれかにする`];
  }
  if (!isStr(spec.question)) errors.push("question(図の問いかけ)がない");
  if (spec.eyebrow !== undefined && !isStr(spec.eyebrow)) errors.push("eyebrow は文字列で書く");
  if (spec.approx !== undefined && typeof spec.approx !== "boolean" && !isStr(spec.approx)) {
    errors.push("approx は true か文字列で書く");
  }
  checkSummary(spec.summary, errors);

  // 凡例
  const legend = new Set<string>();
  if (spec.legend !== undefined) {
    if (!Array.isArray(spec.legend)) errors.push("legend は配列で書く");
    else
      spec.legend.forEach((item, index) => {
        if (!isObj(item) || !isStr(item.key) || !isStr(item.label)) {
          errors.push(`legend[${index}] に key と label が要る`);
          return;
        }
        if (legend.has(item.key)) errors.push(`legend のキー「${item.key}」が重複している`);
        if (item.tone !== undefined && !(TONES as readonly unknown[]).includes(item.tone)) {
          errors.push(`legend[${index}] の tone「${String(item.tone)}」は ${TONES.join(" / ")} のどれか`);
        }
        legend.add(item.key);
      });
  }

  // 段の数
  const steps = spec.steps;
  if (!Array.isArray(steps) || steps.length === 0) {
    errors.push("steps が空か配列でない");
    return errors;
  }
  if (steps.length !== stepCount) {
    errors.push(`steps の数(${steps.length})が operationSteps の数(${stepCount})と違う`);
  }
  const stepObjs: Obj[] = [];
  steps.forEach((step, index) => {
    if (!isObj(step)) errors.push(`steps[${index}] が「キー: 値」の形でない`);
    else {
      checkStepBase(step, `steps[${index}]`, errors);
      stepObjs.push(step);
    }
  });
  if (stepObjs.length !== steps.length) return errors;

  switch (kind) {
    case "zones":
      validateZones(spec, stepObjs, legend, errors);
      break;
    case "tiers":
      validateTiers(spec, stepObjs, legend, errors);
      break;
    case "compare":
      validateCompare(spec, stepObjs, errors);
      break;
    case "grid":
      validateGrid(spec, stepObjs, legend, errors);
      break;
    case "sequence":
      validateSequence(spec, stepObjs, legend, errors);
      break;
    case "graph":
      validateGraph(spec, stepObjs, legend, errors);
      break;
    case "trace":
      validateTrace(spec, stepObjs, errors);
      break;
    case "nodes":
      validateNodes(spec, stepObjs, legend, errors);
      break;
    case "timeline":
      validateTimeline(spec, stepObjs, errors);
      break;
    case "mesh":
      validateMesh(spec, stepObjs, legend, errors);
      break;
    case "tree":
      validateTree(spec, stepObjs, legend, errors);
      break;
    case "bars":
      validateBars(spec, stepObjs, legend, errors);
      break;
  }
  return errors;
}

function validateZones(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  const zones = collectIds(spec.zones, "zones", errors);
  if (spec.arrows !== undefined && typeof spec.arrows !== "boolean") errors.push("arrows は true か false で書く");
  const items = collectIds(spec.items, "items", errors);
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRecord(step.place, items, "item", `${where}.place`, errors, (value) => {
      if (value !== null) checkRef(value, zones, "zone", `${where}.place`, errors);
    });
    checkRecord(step.state, items, "item", `${where}.state`, errors, legendKeyChecker(legend, `${where}.state`, errors));
    checkRefList(step.highlight, items, "item", `${where}.highlight`, errors);
    checkRefList(step.zoneFocus, zones, "zone", `${where}.zoneFocus`, errors);
  });
  // 最初の段で、どのものも場所が決まっていないと何も描けない
  const first = steps[0]?.place;
  if (!isObj(first) || Object.keys(first).length === 0) errors.push("steps[0].place で、最初に置くものの場所を決める");
}

function validateTiers(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  if (!isObj(spec.scale) || !isStr(spec.scale.label)) errors.push("scale.label(棒の目盛りの名前)がない");
  const tiers = collectIds(spec.tiers, "tiers", errors);
  if (Array.isArray(spec.tiers)) {
    spec.tiers.forEach((tier, index) => {
      if (!isObj(tier)) return;
      if (!isNum(tier.bar) || tier.bar < 0 || tier.bar > 100) errors.push(`tiers[${index}].bar は 0〜100 の数`);
      if (tier.key !== undefined && (!isStr(tier.key) || !legend.has(tier.key))) {
        errors.push(`tiers[${index}].key: 凡例にないキー「${String(tier.key)}」`);
      }
    });
  }
  const gaps = new Set<string>();
  if (spec.gaps !== undefined) {
    if (!Array.isArray(spec.gaps)) errors.push("gaps は配列で書く");
    else
      spec.gaps.forEach((gap, index) => {
        if (!isObj(gap) || !isStr(gap.id) || !isStr(gap.label)) {
          errors.push(`gaps[${index}] に id と label が要る`);
          return;
        }
        checkRef(gap.after, tiers, "tier", `gaps[${index}].after`, errors);
        gaps.add(gap.id);
      });
  }
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRefList(step.reveal, tiers, "tier", `${where}.reveal`, errors);
    checkRefList(step.focus, tiers, "tier", `${where}.focus`, errors);
    checkRefList(step.gaps, gaps, "gap", `${where}.gaps`, errors);
    checkRecord(step.state, tiers, "tier", `${where}.state`, errors, legendKeyChecker(legend, `${where}.state`, errors));
  });
}

function validateCompare(spec: Obj, steps: Obj[], errors: string[]) {
  const columns = collectIds(spec.columns, "columns", errors);
  const counts = new Map<string, number>();
  if (Array.isArray(spec.columns)) {
    if (spec.columns.length < 2 || spec.columns.length > 4) errors.push(`columns は 2〜4 列(いま ${spec.columns.length} 列)`);
    spec.columns.forEach((column, index) => {
      if (!isObj(column)) return;
      if (column.tone !== undefined && !(TONES as readonly unknown[]).includes(column.tone)) {
        errors.push(`columns[${index}].tone「${String(column.tone)}」は ${TONES.join(" / ")} のどれか`);
      }
      const units = column.units;
      if (!isObj(units) || !isNum(units.count) || units.count < 1 || units.count > 64) {
        errors.push(`columns[${index}].units.count は 1〜64 の数`);
        return;
      }
      if (units.cols !== undefined && (!isNum(units.cols) || units.cols < 1)) errors.push(`columns[${index}].units.cols は 1 以上の数`);
      if (isStr(column.id)) counts.set(column.id, units.count);
    });
  }
  steps.forEach((step, index) => {
    const where = `steps[${index}].cells`;
    checkRecord(step.cells, columns, "column", where, errors, (cell, key) => {
      if (!isObj(cell)) {
        errors.push(`${where}.${key} は「キー: 値」の形で書く`);
        return;
      }
      const max = counts.get(key) ?? 0;
      if (cell.lit !== undefined && (!isNum(cell.lit) || cell.lit < 0 || cell.lit > max)) {
        errors.push(`${where}.${key}.lit は 0〜${max}(units.count)の数`);
      }
      if (cell.order !== undefined && !(FILL_ORDERS as readonly unknown[]).includes(cell.order)) {
        errors.push(`${where}.${key}.order は ${FILL_ORDERS.join(" / ")} のどれか`);
      }
      if (cell.mark !== undefined && !(MARKS as readonly unknown[]).includes(cell.mark)) {
        errors.push(`${where}.${key}.mark は ${MARKS.join(" / ")} のどれか`);
      }
    });
  });
}

function validateGrid(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  const rows = Array.isArray(spec.rows) ? spec.rows.length : 0;
  const cols = Array.isArray(spec.cols) ? spec.cols.length : 0;
  if (rows === 0) errors.push("rows(行の見出し)が空");
  if (cols === 0) errors.push("cols(列の見出し)が空");
  if (rows > 16 || cols > 16) errors.push("grid は 16 行 × 16 列まで");
  if (spec.initial !== undefined) {
    if (!Array.isArray(spec.initial) || spec.initial.length !== rows || spec.initial.some((row) => !Array.isArray(row) || row.length !== cols)) {
      errors.push(`initial は ${rows} 行 × ${cols} 列の配列で書く`);
    }
  }
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    const key = legendKeyChecker(legend, `${where}.cells`, errors);
    checkRecord(step.cells, null, "", `${where}.cells`, errors, (value, address) => {
      checkCellAddress(address, rows, cols, `${where}.cells`, errors);
      key(value);
    });
    checkRecord(step.values, null, "", `${where}.values`, errors, (_value, address) => {
      checkCellAddress(address, rows, cols, `${where}.values`, errors);
    });
    if (step.focus !== undefined) {
      if (!Array.isArray(step.focus)) errors.push(`${where}.focus は配列で書く`);
      else for (const address of step.focus) checkCellAddress(String(address), rows, cols, `${where}.focus`, errors);
    }
  });
}

function validateSequence(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  const actors = collectIds(spec.actors, "actors", errors);
  if (Array.isArray(spec.actors) && spec.actors.length > 5) errors.push("actors は 5 人まで");
  const messages = collectIds(spec.messages, "messages", errors);
  if (Array.isArray(spec.messages)) {
    spec.messages.forEach((message, index) => {
      if (!isObj(message)) return;
      checkRef(message.from, actors, "actor", `messages[${index}].from`, errors);
      checkRef(message.to, actors, "actor", `messages[${index}].to`, errors);
      if (message.key !== undefined && (!isStr(message.key) || !legend.has(message.key))) {
        errors.push(`messages[${index}].key: 凡例にないキー「${String(message.key)}」`);
      }
    });
  }
  const sent = new Set<string>();
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRefList(step.send, messages, "message", `${where}.send`, errors);
    if (Array.isArray(step.send)) {
      for (const id of step.send) {
        if (sent.has(String(id))) errors.push(`${where}.send: メッセージ「${String(id)}」を 2 回送っている`);
        sent.add(String(id));
      }
    }
    checkRecord(step.state, actors, "actor", `${where}.state`, errors, legendKeyChecker(legend, `${where}.state`, errors));
  });
}

function validateGraph(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  const nodes = collectIds(spec.nodes, "nodes", errors);
  if (Array.isArray(spec.nodes)) {
    spec.nodes.forEach((node, index) => {
      if (!isObj(node)) return;
      if (!isNum(node.x) || node.x < 0 || node.x > 100 || !isNum(node.y) || node.y < 0 || node.y > 100) {
        errors.push(`nodes[${index}] の x・y は 0〜100 の数`);
      }
      if (node.hidden !== undefined && typeof node.hidden !== "boolean") errors.push(`nodes[${index}].hidden は true か false`);
    });
  }
  const edges = new Set<string>();
  if (!Array.isArray(spec.edges)) errors.push("edges が配列でない");
  else
    spec.edges.forEach((edge, index) => {
      if (!isObj(edge)) {
        errors.push(`edges[${index}] が「キー: 値」の形でない`);
        return;
      }
      checkRef(edge.from, nodes, "node", `edges[${index}].from`, errors);
      checkRef(edge.to, nodes, "node", `edges[${index}].to`, errors);
      if (edge.hidden !== undefined && typeof edge.hidden !== "boolean") errors.push(`edges[${index}].hidden は true か false`);
      const id = edgeId(edge as { id?: string; from: string; to: string });
      if (edges.has(id)) errors.push(`edges の id「${id}」が重複している`);
      edges.add(id);
    });
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRecord(step.nodes, nodes, "node", `${where}.nodes`, errors, legendKeyChecker(legend, `${where}.nodes`, errors));
    checkRecord(step.edges, edges, "edge", `${where}.edges`, errors, legendKeyChecker(legend, `${where}.edges`, errors));
    checkRecord(step.notes, nodes, "node", `${where}.notes`, errors, () => {});
    checkRefList(step.focus, nodes, "node", `${where}.focus`, errors);
  });
}

function validateTrace(spec: Obj, steps: Obj[], errors: string[]) {
  if (!isStr(spec.language)) errors.push("language(言語の名前)がない");
  const lines = isStr(spec.code) ? codeLines(spec.code).length : 0;
  if (lines === 0) errors.push("code(コード)がない");
  if (lines > 30) errors.push(`code は 30 行まで(いま ${lines} 行)`);
  const vars = collectIds(spec.vars, "vars", errors);
  if (spec.panes !== undefined) {
    if (!Array.isArray(spec.panes)) errors.push("panes は配列で書く");
    else for (const pane of spec.panes) if (!(TRACE_PANES as readonly unknown[]).includes(pane)) errors.push(`panes の「${String(pane)}」は ${TRACE_PANES.join(" / ")} のどれか`);
  }
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    if (step.line !== undefined && (!isNum(step.line) || !Number.isInteger(step.line) || step.line < 1 || step.line > lines)) {
      errors.push(`${where}.line は 1〜${lines}(コードの行数)の整数`);
    }
    checkRecord(step.set, vars, "var", `${where}.set`, errors, (value, key) => {
      if (value !== null && typeof value !== "string") errors.push(`${where}.set.${key} は文字列か null で書く(数も "3" のように)`);
    });
    if (step.stack !== undefined) {
      if (!Array.isArray(step.stack)) errors.push(`${where}.stack は配列で書く`);
      else step.stack.forEach((frame, i) => {
        if (!isObj(frame) || !isStr(frame.fn)) errors.push(`${where}.stack[${i}] に fn(関数名)が要る`);
      });
    }
    if (step.output !== undefined && typeof step.output !== "string") errors.push(`${where}.output は文字列で書く`);
  });
}

function validateNodes(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  const nodes = collectIds(spec.nodes, "nodes", errors);
  const inputs = new Map<string, Set<string>>();
  const outputs = new Map<string, Set<string>>();
  if (Array.isArray(spec.nodes)) {
    if (spec.nodes.length > 12) errors.push("nodes は 12 個まで");
    spec.nodes.forEach((node, index) => {
      if (!isObj(node) || !isStr(node.id)) return;
      if (!isNum(node.col) || !Number.isInteger(node.col) || node.col < 0 || node.col > 5) errors.push(`nodes[${index}].col は 0〜5 の整数`);
      if (node.row !== undefined && (!isNum(node.row) || node.row < 0)) errors.push(`nodes[${index}].row は 0 以上の数`);
      checkTone(node.tone, `nodes[${index}].tone`, errors);
      const list = (value: unknown, what: string) => {
        if (value === undefined) return new Set<string>();
        if (!Array.isArray(value) || value.some((v) => !isStr(v))) {
          errors.push(`nodes[${index}].${what} は文字列の配列で書く`);
          return new Set<string>();
        }
        const ports = new Set(value as string[]);
        // 同じ名前のポートが 2 つあると、線の端と値の欄がどちらのポートか決まらない
        if (ports.size !== value.length) errors.push(`nodes[${index}].${what} に同じ名前のポートが重複している`);
        return ports;
      };
      inputs.set(node.id, list(node.inputs, "inputs"));
      outputs.set(node.id, list(node.outputs, "outputs"));
    });
  }
  const edges = collectIdList(spec.edges, errors);
  const edgeEnds = new Map<string, [string, string]>();
  if (Array.isArray(spec.edges)) {
    spec.edges.forEach((edge, index) => {
      if (!isObj(edge)) return;
      const from = splitPort(edge.from);
      const to = splitPort(edge.to);
      if (!from) errors.push(`edges[${index}].from は "ノード.出力ポート" で書く`);
      else if (!nodes.has(from[0])) errors.push(`edges[${index}].from: 未定義の node「${from[0]}」`);
      else if (!outputs.get(from[0])?.has(from[1])) errors.push(`edges[${index}].from: ノード「${from[0]}」に出力ポート「${from[1]}」がない`);
      if (!to) errors.push(`edges[${index}].to は "ノード.入力ポート" で書く`);
      else if (!nodes.has(to[0])) errors.push(`edges[${index}].to: 未定義の node「${to[0]}」`);
      else if (!inputs.get(to[0])?.has(to[1])) errors.push(`edges[${index}].to: ノード「${to[0]}」に入力ポート「${to[1]}」がない`);
      if (from && to && isStr(edge.id)) edgeEnds.set(edge.id, [from[0], to[0]]);
    });
  }
  // 画面(nodesState)と同じ順で、見えているノード・つながっている線を積み上げる
  const shown = new Set<string>();
  const connected = new Set<string>(steps.some((step) => step.connect !== undefined) ? [] : edges);
  const bothShown = (id: unknown) => {
    const ends = edgeEnds.get(String(id));
    return !ends || (shown.has(ends[0]) && shown.has(ends[1]));
  };
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    if (index === 0 && step.show === undefined) nodes.forEach((id) => shown.add(id));
    checkRefList(step.show, nodes, "node", `${where}.show`, errors);
    if (Array.isArray(step.show)) for (const id of step.show) shown.add(String(id));
    for (const key of ["connect", "disconnect", "flow"] as const) {
      checkRefList(step[key], edges, "edge", `${where}.${key}`, errors);
    }
    if (Array.isArray(step.connect)) {
      for (const id of step.connect) {
        if (!bothShown(id)) errors.push(`${where}.connect: 線「${String(id)}」の両端のノードが、まだ show されていない`);
        connected.add(String(id));
      }
    }
    if (Array.isArray(step.disconnect)) for (const id of step.disconnect) connected.delete(String(id));
    // 画面は「つながっていて両端が見えている線」にだけ流れを描く。それ以外の flow は黙って消えるので誤りにする
    if (Array.isArray(step.flow)) {
      for (const id of step.flow) {
        if (edges.has(String(id)) && (!connected.has(String(id)) || !bothShown(id))) errors.push(`${where}.flow: 線「${String(id)}」はこの段でつながっていない(connect・show が先)`);
      }
    }
    checkRecord(step.state, nodes, "node", `${where}.state`, errors, legendKeyChecker(legend, `${where}.state`, errors));
    checkRecord(step.values, null, "", `${where}.values`, errors, (value, ref) => {
      const port = splitPort(ref);
      if (!port || !nodes.has(port[0]) || !(inputs.get(port[0])?.has(port[1]) || outputs.get(port[0])?.has(port[1]))) {
        errors.push(`${where}.values: ポート「${ref}」がない`);
      }
      if (typeof value !== "string") errors.push(`${where}.values.${ref} は文字列で書く`);
    });
    checkRefList(step.focus, nodes, "node", `${where}.focus`, errors);
  });
}

/** 線・イベントなど id が必須の一覧(label は任意) */
function collectIdList(list: unknown, errors: string[], where = "edges"): Set<string> {
  const ids = new Set<string>();
  if (list === undefined) return ids;
  if (!Array.isArray(list)) {
    errors.push(`${where} は配列で書く`);
    return ids;
  }
  list.forEach((item, index) => {
    if (!isObj(item) || !isStr(item.id)) {
      errors.push(`${where}[${index}] に id がない`);
      return;
    }
    if (ids.has(item.id)) errors.push(`${where} の id「${item.id}」が重複している`);
    ids.add(item.id);
  });
  return ids;
}

function validateTimeline(spec: Obj, steps: Obj[], errors: string[]) {
  const duration = isNum(spec.duration) && spec.duration > 0 ? spec.duration : 0;
  if (duration === 0) errors.push("duration(全体の長さ)は 0 より大きい数");
  if (spec.tick !== undefined && (!isNum(spec.tick) || spec.tick <= 0)) errors.push("tick は 0 より大きい数");
  // 目盛りは tick ごとに 1 本描く。細かすぎると軸の数字が重なる(と描画が重くなる)
  else if (isNum(spec.tick) && duration / spec.tick > 20) errors.push(`tick が細かすぎる(duration ÷ tick は 20 まで。いま ${Math.round((duration / spec.tick) * 100) / 100})`);
  const tracks = collectIds(spec.tracks, "tracks", errors);
  const ranges = new Map<string, [number, number]>();
  if (Array.isArray(spec.tracks)) {
    if (spec.tracks.length > 6) errors.push("tracks は 6 本まで");
    spec.tracks.forEach((track, index) => {
      if (!isObj(track) || !isStr(track.id)) return;
      if (track.curve) {
        const range = track.range;
        if (!Array.isArray(range) || range.length !== 2 || !isNum(range[0]) || !isNum(range[1]) || range[0] >= range[1]) {
          errors.push(`tracks[${index}].range は [最小, 最大](カーブのあるトラックは必須)`);
        } else ranges.set(track.id, [range[0], range[1]]);
      }
      checkTone(track.tone, `tracks[${index}].tone`, errors);
    });
  }
  const inTime = (t: unknown, where: string) => {
    if (!isNum(t) || t < 0 || t > duration) errors.push(`${where} は 0〜${duration}(duration)の数`);
  };
  const marks = new Set<string>();
  for (const [name, list] of [["events", spec.events], ["spans", spec.spans]] as const) {
    collectIdList(list, errors, name).forEach((id) => {
      if (marks.has(id)) errors.push(`${name} の id「${id}」が events・spans の間で重複している`);
      marks.add(id);
    });
    if (Array.isArray(list)) {
      list.forEach((item, index) => {
        if (!isObj(item)) return;
        if (!isStr(item.label)) errors.push(`${name}[${index}] に label がない`);
        if (name === "events") inTime(item.t, `events[${index}].t`);
        else {
          inTime(item.from, `spans[${index}].from`);
          inTime(item.to, `spans[${index}].to`);
          if (isNum(item.from) && isNum(item.to) && item.from >= item.to) errors.push(`spans[${index}] は from < to`);
          checkTone(item.tone, `spans[${index}].tone`, errors);
        }
        if (item.track !== undefined) checkRef(item.track, tracks, "track", `${name}[${index}].track`, errors);
      });
    }
  }
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRecord(step.keys, tracks, "track", `${where}.keys`, errors, (list, trackId) => {
      if (!Array.isArray(list)) {
        errors.push(`${where}.keys.${trackId} は配列で書く`);
        return;
      }
      const range = ranges.get(trackId);
      list.forEach((key, i) => {
        if (!isObj(key)) {
          errors.push(`${where}.keys.${trackId}[${i}] は { t, v } で書く`);
          return;
        }
        inTime(key.t, `${where}.keys.${trackId}[${i}].t`);
        if (range) {
          if (!isNum(key.v) || key.v < range[0] || key.v > range[1]) errors.push(`${where}.keys.${trackId}[${i}].v は ${range[0]}〜${range[1]}(range)の数`);
        }
      });
      const times = list.filter(isObj).map((key) => key.t);
      if (times.some((t, i) => i > 0 && isNum(t) && isNum(times[i - 1]) && (t as number) <= (times[i - 1] as number))) errors.push(`${where}.keys.${trackId} は t の小さい順に、同じ t を重ねずに書く`);
    });
    if (step.playhead !== undefined) inTime(step.playhead, `${where}.playhead`);
    checkRecord(step.interp, tracks, "track", `${where}.interp`, errors, (value) => {
      if (!(INTERPS as readonly unknown[]).includes(value)) errors.push(`${where}.interp の値「${String(value)}」は ${INTERPS.join(" / ")} のどれか`);
    });
    checkRefList(step.reveal, marks, "event / span", `${where}.reveal`, errors);
    checkRefList(step.focus, new Set([...marks, ...tracks]), "event / span / track", `${where}.focus`, errors);
  });
}

function isVec3(value: unknown): boolean {
  return Array.isArray(value) && value.length === 3 && value.every(isNum);
}

/** callout の「+4 面」「-2 頂点」「12 辺」などを読む(数え方の照合に使う) */
function parseCount(value: unknown): { delta: boolean; n: number; what: "面" | "頂点" | "辺" } | null {
  if (!isStr(value)) return null;
  const match = /^([+\-−]?)(\d+)\s*(面|頂点|辺)$/.exec(value.trim());
  if (!match) return null;
  const sign = match[1] === "-" || match[1] === "−" ? -1 : 1;
  return { delta: match[1] !== "", n: sign * Number(match[2]), what: match[3] as "面" | "頂点" | "辺" };
}

function validateMesh(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  if (spec.view !== undefined && !(MESH_VIEWS as readonly unknown[]).includes(spec.view)) errors.push(`view は ${MESH_VIEWS.join(" / ")} のどれか`);
  if (!isObj(spec.verts) || Object.keys(spec.verts).length === 0) {
    errors.push("verts(頂点)が空");
    return;
  }
  const verts = new Map<string, unknown>(Object.entries(spec.verts));
  for (const [id, pos] of verts) if (!isVec3(pos)) errors.push(`verts.${id} は [x, y, z] の 3 つの数`);
  const faces = new Map<string, string[]>();
  const addFaces = (record: unknown, where: string) => {
    checkRecord(record, null, "", where, errors, (list, id) => {
      // 同じ id で足すと前の面を黙って置き換え、面の数も増えない(callout の数え方とずれる)
      if (faces.has(id)) errors.push(`${where}: 面「${id}」はもうある`);
      if (!Array.isArray(list) || list.length < 3) {
        errors.push(`${where}.${id} は 3 つ以上の頂点の配列`);
        return;
      }
      for (const v of list) if (!verts.has(String(v))) errors.push(`${where}.${id}: 未定義の頂点「${String(v)}」`);
      faces.set(id, list.map(String));
    });
  };
  addFaces(spec.faces, "faces");
  const checkPair = (pair: unknown, where: string) => {
    if (!Array.isArray(pair) || pair.length !== 2) errors.push(`${where} は [頂点, 頂点] で書く`);
    else for (const v of pair) if (!verts.has(String(v))) errors.push(`${where}: 未定義の頂点「${String(v)}」`);
  };
  const lines: [string, string][] = [];
  if (spec.lines !== undefined) {
    if (!Array.isArray(spec.lines)) errors.push("lines は配列で書く");
    else
      spec.lines.forEach((pair, i) => {
        checkPair(pair, `lines[${i}]`);
        if (Array.isArray(pair) && pair.length === 2) lines.push([String(pair[0]), String(pair[1])]);
      });
  }
  const checkUv = (record: unknown, where: string) =>
    checkRecord(record, null, "", where, errors, (uv, id) => {
      if (!verts.has(id)) errors.push(`${where}: 未定義の頂点「${id}」`);
      if (!Array.isArray(uv) || uv.length !== 2 || !uv.every((n) => isNum(n) && n >= 0 && n <= 1)) errors.push(`${where}.${id} は [u, v](0〜1)`);
    });
  checkUv(spec.uv, "uv");
  // 辺は画面と同じ数え方(面の周り+面に含まれない lines。共有する辺は 1 本)
  const count = () => ({ 面: faces.size, 頂点: verts.size, 辺: meshEdges(Object.fromEntries(faces), lines).length });
  let before = count();
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    if (step.add !== undefined) {
      if (!isObj(step.add)) errors.push(`${where}.add は { verts, faces } で書く`);
      else {
        checkRecord(step.add.verts, null, "", `${where}.add.verts`, errors, (pos, id) => {
          if (verts.has(id)) errors.push(`${where}.add.verts: 頂点「${id}」はもうある`);
          if (!isVec3(pos)) errors.push(`${where}.add.verts.${id} は [x, y, z]`);
          verts.set(id, pos);
        });
        addFaces(step.add.faces, `${where}.add.faces`);
        checkUv(step.add.uv, `${where}.add.uv`);
      }
    }
    if (step.remove !== undefined) {
      if (!isObj(step.remove)) errors.push(`${where}.remove は { verts, faces } で書く`);
      else {
        if (Array.isArray(step.remove.faces)) for (const id of step.remove.faces) {
          if (!faces.has(String(id))) errors.push(`${where}.remove.faces: 未定義の面「${String(id)}」`);
          faces.delete(String(id));
        }
        if (Array.isArray(step.remove.verts)) for (const id of step.remove.verts) {
          if (!verts.has(String(id))) errors.push(`${where}.remove.verts: 未定義の頂点「${String(id)}」`);
          verts.delete(String(id));
          for (const [face, list] of faces) if (list.includes(String(id))) errors.push(`${where}.remove.verts: 頂点「${String(id)}」はまだ面「${face}」で使われている`);
          if (lines.some((pair) => pair.includes(String(id)))) errors.push(`${where}.remove.verts: 頂点「${String(id)}」はまだ lines で使われている`);
        }
      }
    }
    checkRecord(step.move, null, "", `${where}.move`, errors, (pos, id) => {
      if (!verts.has(id)) errors.push(`${where}.move: 未定義の頂点「${id}」`);
      if (!isVec3(pos)) errors.push(`${where}.move.${id} は [x, y, z]`);
    });
    if (step.select !== undefined) {
      const sel = step.select;
      if (!isObj(sel)) errors.push(`${where}.select は { verts, edges, faces } で書く`);
      else {
        if (Array.isArray(sel.verts)) for (const v of sel.verts) if (!verts.has(String(v))) errors.push(`${where}.select.verts: 未定義の頂点「${String(v)}」`);
        if (Array.isArray(sel.faces)) for (const f of sel.faces) if (!faces.has(String(f))) errors.push(`${where}.select.faces: 未定義の面「${String(f)}」`);
        if (Array.isArray(sel.edges)) sel.edges.forEach((pair, i) => checkPair(pair, `${where}.select.edges[${i}]`));
      }
    }
    checkRecord(step.state, null, "", `${where}.state`, errors, (value, id) => {
      if (!faces.has(id)) errors.push(`${where}.state: 未定義の面「${id}」`);
      legendKeyChecker(legend, `${where}.state`, errors)(value);
    });
    if (step.view !== undefined && !(MESH_VIEWS as readonly unknown[]).includes(step.view)) errors.push(`${where}.view は ${MESH_VIEWS.join(" / ")} のどれか`);
    if (step.seams !== undefined) {
      if (!Array.isArray(step.seams)) errors.push(`${where}.seams は配列で書く`);
      else step.seams.forEach((pair, i) => checkPair(pair, `${where}.seams[${i}]`));
    }
    // callout の数え方の照合(「+4 面」は前の段からの増減、「6 面」はこの段の数)
    const after = count();
    const claim = isObj(step.callout) ? parseCount(step.callout.value) : null;
    if (claim) {
      const actual = claim.delta ? after[claim.what] - before[claim.what] : after[claim.what];
      if (actual !== claim.n) errors.push(`${where}.callout「${String((step.callout as Obj).value)}」が実際の${claim.what}の数(${claim.delta ? (actual >= 0 ? "+" : "") : ""}${actual})と合わない`);
    }
    before = after;
  });
}

function validateTree(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  if (!(TREE_MODES as readonly unknown[]).includes(spec.mode)) errors.push(`mode は ${TREE_MODES.join(" / ")} のどれか`);
  const items = collectIds(spec.items, "items", errors);
  if (Array.isArray(spec.items) && spec.items.length > 14) errors.push("items は 14 個まで");
  const parent = new Map<string, string | null>();
  if (Array.isArray(spec.items)) {
    spec.items.forEach((item, index) => {
      if (!isObj(item) || !isStr(item.id)) return;
      if (item.parent !== undefined) checkRef(item.parent, items, "item", `items[${index}].parent`, errors);
      parent.set(item.id, isStr(item.parent) ? item.parent : null);
      if (item.hidden !== undefined && typeof item.hidden !== "boolean") errors.push(`items[${index}].hidden は true か false`);
    });
  }
  const checkCycle = (where: string) => {
    for (const start of parent.keys()) {
      const seen = new Set<string>();
      let at: string | null | undefined = start;
      while (at) {
        if (seen.has(at)) {
          errors.push(`${where}: 親子が輪になっている(「${start}」から辿ると戻ってくる)`);
          return;
        }
        seen.add(at);
        at = parent.get(at);
      }
    }
  };
  checkCycle("items");
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRecord(step.parent, items, "item", `${where}.parent`, errors, (value, id) => {
      if (value !== null) checkRef(value, items, "item", `${where}.parent.${id}`, errors);
      parent.set(id, value === null ? null : String(value));
    });
    if (step.parent !== undefined) checkCycle(`${where}.parent`);
    if (step.order !== undefined) {
      if (!Array.isArray(step.order)) errors.push(`${where}.order は配列で書く`);
      else {
        const set = new Set(step.order.map(String));
        if (set.size !== step.order.length || set.size !== items.size || [...set].some((id) => !items.has(id))) {
          errors.push(`${where}.order は全項目(${items.size} 個)を 1 回ずつ並べる`);
        }
      }
    }
    checkRecord(step.enabled, items, "item", `${where}.enabled`, errors, (value, id) => {
      if (typeof value !== "boolean") errors.push(`${where}.enabled.${id} は true か false`);
    });
    checkRecord(step.state, items, "item", `${where}.state`, errors, legendKeyChecker(legend, `${where}.state`, errors));
    checkRecord(step.values, items, "item", `${where}.values`, errors, (value, id) => {
      if (typeof value !== "string") errors.push(`${where}.values.${id} は文字列で書く`);
    });
    for (const key of ["reveal", "run", "loop", "focus"] as const) checkRefList(step[key], items, "item", `${where}.${key}`, errors);
    if (step.result !== undefined && typeof step.result !== "string") errors.push(`${where}.result は文字列で書く`);
  });
}

function validateBars(spec: Obj, steps: Obj[], legend: Set<string>, errors: string[]) {
  const bars = collectIds(spec.bars, "bars", errors);
  if (Array.isArray(spec.bars) && spec.bars.length > 12) errors.push("bars は 12 本まで");
  const max = spec.max === undefined ? 100 : spec.max;
  if (typeof max !== "number" || !(max > 0)) errors.push("max は正の数で書く");
  if (Array.isArray(spec.bars)) {
    spec.bars.forEach((bar, index) => {
      if (isObj(bar) && bar.tone !== undefined && !(TONES as readonly unknown[]).includes(bar.tone)) {
        errors.push(`bars[${index}] の tone「${String(bar.tone)}」は ${TONES.join(" / ")} のどれか`);
      }
    });
  }
  steps.forEach((step, index) => {
    const where = `steps[${index}]`;
    checkRecord(step.values, bars, "bar", `${where}.values`, errors, (value, id) => {
      if (typeof value !== "number" || value < 0 || (typeof max === "number" && value > max)) {
        errors.push(`${where}.values.${id} は 0〜${String(max)} の数で書く`);
      }
    });
    checkRecord(step.labels, bars, "bar", `${where}.labels`, errors, (value, id) => {
      if (typeof value !== "string") errors.push(`${where}.labels.${id} は文字列で書く`);
    });
    checkRecord(step.state, bars, "bar", `${where}.state`, errors, legendKeyChecker(legend, `${where}.state`, errors));
    checkRefList(step.focus, bars, "bar", `${where}.focus`, errors);
  });
  const first = steps[0]?.values;
  if (!isObj(first) || Object.keys(first).length === 0) errors.push("steps[0].values で、最初の棒の値を決める");
}

/** 検証を通った spec だけを返す(画面側のフォールバック判定) */
export function usableVisual(spec: unknown, stepCount: number): VisualSpec | undefined {
  if (spec === undefined || spec === null) return undefined;
  return validateVisual(spec, stepCount).length === 0 ? (spec as VisualSpec) : undefined;
}
