---
name: "検証用: nodes の正しい例"
category: DCC
subcategory: Blender
summary: "エラー 0 件になること。"
expectErrors: []
operationSteps:
  - label: "置く"
  - label: "つなぐ"
visual:
  kind: nodes
  question: "色はどこを通る?"
  legend: [{ key: done, label: "出力済み" }]
  nodes:
    - { id: tex, label: "Image Texture", col: 0, outputs: [Color] }
    - { id: bsdf, label: "Principled BSDF", col: 1, inputs: [Base Color], outputs: [BSDF] }
    - { id: out, label: "Material Output", col: 2, inputs: [Surface] }
  edges:
    - { id: e1, from: "tex.Color", to: "bsdf.Base Color" }
    - { id: e2, from: "bsdf.BSDF", to: "out.Surface" }
  steps:
    - { show: [tex, bsdf, out] }
    - { connect: [e1, e2], flow: [e1, e2], state: { out: done }, values: { "bsdf.Base Color": "画像の色" } }
---

検証用のフィクスチャ(章ではない)。
