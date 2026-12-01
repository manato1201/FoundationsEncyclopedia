// 段の解決(src/lib/visual/state.ts)の自己テスト(npm run verify:visuals の続きで走る)。
//
// verify-visuals.mjs は「書いた visual が正しいか」を見る。こちらは「正しい visual から、画面に渡す状態を正しく作るか」を見る。
// 画面の部品(.tsx)は Node で動かせないので、描く前の計算(補間・カーブの点・mesh の状態と縮尺)を state.ts に置き、ここで確かめる。
// Node の型除去(--experimental-strip-types)で .ts をそのまま読む。
import assert from "node:assert/strict";
import { curvePoints, interpolate, meshBounds, meshState, traceState } from "../src/lib/visual/state.ts";

const cases = [];
const test = (name, fn) => cases.push({ name, fn });

// ---- timeline ----
test("step 補間: ちょうど次のキーの時刻では、そのキーの値", () => {
  const keys = [{ t: 0, v: 0 }, { t: 10, v: 1 }, { t: 20, v: 3 }];
  assert.equal(interpolate(keys, 5, "step"), 0);
  assert.equal(interpolate(keys, 10, "step"), 1);
  assert.equal(interpolate(keys, 20, "step"), 3);
  assert.equal(interpolate(keys, 10, "linear"), 1);
});

test("カーブの点はキーを必ず通る(等間隔の標本でキーの角を落とさない)", () => {
  const keys = [{ t: 0, v: 0 }, { t: 7, v: 10 }, { t: 20, v: 2 }];
  for (const mode of ["linear", "step", "ease"]) {
    const pts = curvePoints(keys, mode);
    for (const key of keys) assert.ok(pts.some(([t, v]) => t === key.t && v === key.v), `${mode}: キー t=${key.t} を通らない`);
  }
  assert.deepEqual(curvePoints(keys, "linear"), [[0, 0], [7, 10], [20, 2]]);
  // step は次のキーの時刻まで値を保ってから縦に跳ねる(斜めの線にならない)
  assert.deepEqual(curvePoints(keys, "step"), [[0, 0], [7, 0], [7, 10], [20, 10], [20, 2]]);
});

// ---- trace ----
test("trace: 同じ値を書き直しただけの変数は「変わった」にしない", () => {
  const spec = {
    kind: "trace",
    steps: [{ set: { total: "0", i: "0" } }, { set: { total: "0", i: "1" } }, { set: { i: null } }],
  };
  assert.deepEqual([...traceState(spec, 0).changed].sort(), ["i", "total"]);
  assert.deepEqual([...traceState(spec, 1).changed], ["i"]);
  assert.equal(traceState(spec, 2).vars.i, undefined);
});

// ---- mesh ----
/** 頂点 a と面 a が同じ id(名前空間は別) */
const mesh = {
  kind: "mesh",
  verts: { a: [0, 0, 0], b: [1, 0, 0], c: [1, 1, 0], d: [0, 1, 0] },
  faces: { a: ["a", "b", "c"] },
  uv: { a: [0.2, 0.2], b: [0.4, 0.2], c: [0.4, 0.4], d: [0.2, 0.4] },
  steps: [
    { view: "uv", select: { faces: ["a"] } },
    { move: { a: [0, 0, 1] } },
    { remove: { verts: ["d"] } },
  ],
};

test("mesh: 頂点と面の id が同じでも、動かした頂点の面は「新しい面」にならない", () => {
  const s = meshState(mesh, 1);
  assert.ok(s.fresh.verts.has("a"));
  assert.ok(!s.fresh.faces.has("a"));
});

test("mesh: 面を選ぶと、その輪郭の辺も選択中になる", () => {
  assert.deepEqual([...meshState(mesh, 0).selEdges].sort(), ["a|b", "a|c", "b|c"]);
});

test("mesh: 消した頂点は UV からも消える", () => {
  assert.ok("d" in meshState(mesh, 1).uv);
  assert.ok(!("d" in meshState(mesh, 2).uv));
});

test("mesh: UV の縮尺は 0〜1 の枠を必ず含む(枠が図の外にはみ出さない)", () => {
  assert.deepEqual(meshBounds(mesh, "uv"), { minX: 0, maxX: 1, minY: 0, maxY: 1 });
});

let failed = 0;
for (const { name, fn } of cases) {
  try {
    fn();
    console.log(`[state] ${name}: ok`);
  } catch (error) {
    failed += 1;
    console.error(`[state] ${name}: ${error.message}`);
  }
}
if (failed > 0) {
  console.error(`verify:visual-state: 失敗 ${failed} 件`);
  process.exit(1);
}
console.log("verify:visual-state: ok");
