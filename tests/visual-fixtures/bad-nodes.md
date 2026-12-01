---
name: "検証用: nodes の誤り"
category: DCC
subcategory: Blender
summary: "ポートの向き・未定義のポート・表示前の接続。"
expectErrors:
  - "出力ポート「Base Color」がない"
  - "入力ポート「Color」がない"
  - "まだ show されていない"
operationSteps:
  - label: "a"
  - label: "b"
visual:
  kind: nodes
  question: "壊れた nodes"
  nodes:
    - { id: a, label: "A", col: 0, inputs: [Base Color], outputs: [Color] }
    - { id: b, label: "B", col: 1, inputs: [Surface], outputs: [Out] }
  edges:
    - { id: bad, from: "a.Base Color", to: "b.Color" }
    - { id: ok, from: "a.Color", to: "b.Surface" }
  steps:
    - { show: [a], connect: [ok] }
    - { show: [b] }
---

検証用のフィクスチャ(章ではない)。
