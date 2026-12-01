---
name: "検証用: nodes の流れ・ポートの誤り"
category: DCC
subcategory: Blender
summary: "つながる前の線に flow・外した線に flow・同じ名前のポートの重複。"
expectErrors:
  - "steps[0].flow: 線「e1」はこの段でつながっていない"
  - "steps[2].flow: 線「e1」はこの段でつながっていない"
  - "nodes[1].inputs に同じ名前のポートが重複している"
operationSteps:
  - label: "a"
  - label: "b"
  - label: "c"
visual:
  kind: nodes
  question: "壊れた nodes の流れ"
  nodes:
    - { id: a, label: "A", col: 0, outputs: [Color] }
    - { id: b, label: "B", col: 1, inputs: [Color, Color] }
  edges:
    - { id: e1, from: "a.Color", to: "b.Color" }
  steps:
    - { flow: [e1] }
    - { connect: [e1], flow: [e1] }
    - { disconnect: [e1], flow: [e1] }
---

検証用のフィクスチャ(章ではない)。
