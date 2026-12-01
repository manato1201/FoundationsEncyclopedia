---
name: "検証用: mesh の誤り"
category: DCC
subcategory: Blender
summary: "未定義の頂点・callout の数の食い違い。"
expectErrors:
  - "未定義の頂点「z」"
  - "実際の面の数"
operationSteps:
  - label: "a"
visual:
  kind: mesh
  question: "壊れた mesh"
  verts: { a: [0, 0, 0], b: [1, 0, 0], c: [1, 1, 0] }
  faces: { f: [a, b, c] }
  steps:
    - { add: { faces: { g: [a, b, z] } }, callout: { value: "+3 面" } }
---

検証用のフィクスチャ(章ではない)。
