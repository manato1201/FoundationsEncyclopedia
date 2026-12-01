---
name: "検証用: mesh の id の誤り"
category: DCC
subcategory: Blender
summary: "同じ id の面を足す(黙って置き換わる)・lines が使っている頂点を消す。"
expectErrors:
  - "steps[0].add.faces: 面「f」はもうある"
  - "頂点「d」はまだ lines で使われている"
operationSteps:
  - label: "a"
  - label: "b"
visual:
  kind: mesh
  question: "壊れた mesh の id"
  verts: { a: [0, 0, 0], b: [1, 0, 0], c: [1, 1, 0], d: [0, 1, 0] }
  faces: { f: [a, b, c] }
  lines: [[c, d]]
  steps:
    - { add: { faces: { f: [a, c, d] } } }
    - { remove: { verts: [d] } }
---

検証用のフィクスチャ(章ではない)。
