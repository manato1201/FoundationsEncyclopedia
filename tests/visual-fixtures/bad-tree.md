---
name: "検証用: tree の誤り"
category: ツール別
subcategory: Unity
summary: "親子の輪・不完全な order。"
expectErrors:
  - "輪になっている"
  - "全項目"
operationSteps:
  - label: "a"
visual:
  kind: tree
  mode: stack
  question: "壊れた tree"
  items:
    - { id: a, label: "A" }
    - { id: b, label: "B", parent: a }
  steps:
    - { parent: { a: b }, order: [a] }
---

検証用のフィクスチャ(章ではない)。
