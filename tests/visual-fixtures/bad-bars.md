---
name: "検証用: bars の誤り"
category: IT知識
subcategory: "データ構造・計算量"
summary: "bars 型の検証が誤りを検出することの確認用。"
expectErrors: ["0〜100 の数", "未定義の bar"]
operationSteps:
  - label: "値を決める"
visual:
  kind: bars
  question: "棒の値は範囲内か?"
  max: 100
  bars:
    - { id: a, label: "A" }
  steps:
    - values: { a: 120, ghost: 10 }
---

検証用のフィクスチャ(章ではない)。
