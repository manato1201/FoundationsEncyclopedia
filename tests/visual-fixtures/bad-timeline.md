---
name: "検証用: timeline の誤り"
category: DCC
subcategory: Blender
summary: "範囲外の時間・値・補間名。"
expectErrors:
  - "0〜48(duration)"
  - "0〜10(range)"
  - "interp の値"
operationSteps:
  - label: "a"
visual:
  kind: timeline
  question: "壊れた timeline"
  duration: 48
  tracks: [{ id: tx, label: "X", curve: true, range: [0, 10] }]
  steps:
    - { keys: { tx: [{ t: 60, v: 20 }] }, interp: { tx: bezier } }
---

検証用のフィクスチャ(章ではない)。
