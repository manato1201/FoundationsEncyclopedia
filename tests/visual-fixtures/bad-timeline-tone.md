---
name: "検証用: timeline の目盛り・区間の色の誤り"
category: DCC
subcategory: Blender
summary: "細かすぎる tick・凡例にない区間の tone。"
expectErrors:
  - "tick が細かすぎる"
  - "spans[0].tone「red」"
operationSteps:
  - label: "a"
visual:
  kind: timeline
  question: "壊れた timeline"
  duration: 100
  tick: 1
  tracks: [{ id: tr, label: "T" }]
  spans: [{ id: s, from: 0, to: 10, label: "区間", track: tr, tone: red }]
  steps:
    - { playhead: 0 }
---

検証用のフィクスチャ(章ではない)。
