---
name: "検証用: mesh の正しい例"
category: DCC
subcategory: Blender
summary: "エラー 0 件になること(callout の面の増減が合う)。"
expectErrors: []
operationSteps:
  - label: "選ぶ"
  - label: "押し出す"
visual:
  kind: mesh
  question: "押し出すと面はいくつ増える?"
  verts: { a: [0, 0, 0], b: [1, 0, 0], c: [1, 0, 1], d: [0, 0, 1] }
  faces: { top: [a, b, c, d] }
  steps:
    - { select: { faces: [top] } }
    - add:
        verts: { e: [0, 1, 0], f: [1, 1, 0], g: [1, 1, 1], h: [0, 1, 1] }
        faces: { cap: [e, f, g, h], s1: [a, b, f, e], s2: [b, c, g, f], s3: [c, d, h, g], s4: [d, a, e, h] }
      remove: { faces: [top] }
      select: { faces: [cap] }
      callout: { value: "+4 面" }
---

検証用のフィクスチャ(章ではない)。
