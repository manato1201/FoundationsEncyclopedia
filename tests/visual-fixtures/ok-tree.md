---
name: "検証用: tree の正しい例"
category: ツール別
subcategory: Unity
summary: "エラー 0 件になること。"
expectErrors: []
operationSteps:
  - label: "親を決める"
  - label: "付け替える"
visual:
  kind: tree
  mode: tree
  question: "親を動かすと子はどうなる?"
  items:
    - { id: player, label: "Player" }
    - { id: gun, label: "Gun", parent: player }
    - { id: world, label: "World" }
  steps:
    - { focus: [player] }
    - { parent: { gun: world }, focus: [gun] }
---

検証用のフィクスチャ(章ではない)。
