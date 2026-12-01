---
name: "検証用: mesh の辺の数え方(lines を含む)"
category: DCC
subcategory: Blender
summary: "エラー 0 件になること。辺は画面と同じく、面の周り+面に含まれない lines で数える。"
expectErrors: []
operationSteps:
  - label: "三角形と線"
  - label: "線を足す"
visual:
  kind: mesh
  question: "辺はいくつ?"
  verts: { a: [0, 0, 0], b: [1, 0, 0], c: [1, 1, 0], d: [2, 1, 0] }
  faces: { f: [a, b, c] }
  lines: [[c, d]]
  steps:
    - { callout: { value: "4 辺" } }
    - { add: { verts: { e: [2, 2, 0] }, faces: { g: [c, d, e] } }, callout: { value: "+2 辺" } }
---

検証用のフィクスチャ(章ではない)。
