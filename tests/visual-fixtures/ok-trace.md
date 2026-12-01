---
name: "検証用: trace の正しい例"
category: プログラミング言語
subcategory: Python
summary: "エラー 0 件になること。"
expectErrors: []
operationSteps:
  - label: "初期化"
  - label: "ループ"
  - label: "出力"
visual:
  kind: trace
  question: "total はどう増える?"
  language: python
  code: |
    total = 0
    for i in range(2):
        total += i
    print(total)
  vars: [{ id: total, label: "total" }, { id: i, label: "i" }]
  panes: [vars, output]
  steps:
    - { line: 1, set: { total: "0" } }
    - { line: 3, set: { i: "1", total: "1" } }
    - { line: 4, output: "1" }
---

検証用のフィクスチャ(章ではない)。
