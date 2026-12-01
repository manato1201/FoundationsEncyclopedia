---
name: "検証用: trace の誤り"
category: プログラミング言語
subcategory: Python
summary: "行の範囲外・未定義の変数・数の値。"
expectErrors:
  - "line は 1〜2"
  - "未定義の var"
  - "文字列か null"
operationSteps:
  - label: "a"
  - label: "b"
visual:
  kind: trace
  question: "壊れた trace"
  language: python
  code: |
    x = 1
    print(x)
  vars: [{ id: x, label: "x" }]
  steps:
    - { line: 3, set: { y: "1" } }
    - { line: 2, set: { x: 2 } }
---

検証用のフィクスチャ(章ではない)。
