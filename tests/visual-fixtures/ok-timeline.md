---
name: "検証用: timeline の正しい例"
category: DCC
subcategory: Blender
summary: "エラー 0 件になること。"
expectErrors: []
operationSteps:
  - label: "キー 1"
  - label: "キー 2"
  - label: "補間"
visual:
  kind: timeline
  question: "キーの間はどう補間される?"
  duration: 48
  unit: "フレーム"
  tracks: [{ id: tx, label: "位置 X", curve: true, range: [0, 10] }]
  events: [{ id: hit, t: 24, label: "中間", hidden: true }]
  steps:
    - { keys: { tx: [{ t: 0, v: 0 }] }, playhead: 0 }
    - { keys: { tx: [{ t: 0, v: 0 }, { t: 48, v: 10 }] }, playhead: 48 }
    - { interp: { tx: ease }, playhead: 24, reveal: [hit], focus: [hit] }
---

検証用のフィクスチャ(章ではない)。
