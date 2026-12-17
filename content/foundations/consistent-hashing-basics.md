---
name: 一貫性ハッシュの基礎
category: IT知識
subcategory: データベース
summary: サーバーとキーを同じ円環上に置き、キーは時計回りの次のサーバーが担当することで、台数変更時の移動を小さく抑える。
operationSteps:
  - label: サーバーを円環上に置く
    note: サーバー名をハッシュして、位置10、40、70に配置する
  - label: キーの担当を決める
    note: 位置25のキーは、時計回りで次にある位置40のサーバーBが担当する
  - label: 円環を一周して戻る
    note: 位置85のキーは先頭へ回り、位置10のサーバーAが担当する
  - label: サーバーを追加する
    note: 位置55にDを足すと、40超55以下のキーだけがCからDへ移る
  - label: 移動量を確認する
    note: 全キーを振り直す方式と違い、影響は隣の区間だけに閉じる
visual:
  kind: graph
  question: サーバーを1台足すと、どのキーだけが引っ越す?
  legend:
    - { key: server, label: サーバー, tone: blue, mark: "S" }
    - { key: keynode, label: キー, tone: amber, mark: "K" }
    - { key: moved, label: 担当が変わる, tone: pink, mark: "移" }
    - { key: added, label: 追加したサーバー, tone: green, mark: "+" }
  nodes:
    - { id: A, label: "A:10", x: 50, y: 5 }
    - { id: B, label: "B:40", x: 92, y: 45 }
    - { id: C, label: "C:70", x: 50, y: 95 }
    - { id: D, label: "D:55", x: 88, y: 78, hidden: true }
    - { id: k25, label: "k:25", x: 82, y: 12 }
    - { id: k50, label: "k:50", x: 98, y: 62 }
    - { id: k85, label: "k:85", x: 12, y: 55 }
  edges:
    - { from: A, to: B }
    - { from: B, to: C }
    - { from: C, to: A }
    - { from: k25, to: B }
    - { from: k50, to: C }
    - { from: k85, to: A }
    - { from: k50, to: D }
  steps:
    - short: 円環に置く
      nodes: { A: server, B: server, C: server }
      verdict: サーバーもキーも、ハッシュ値の位置で同じ円環に並ぶ
    - short: 担当を決める
      nodes: { k25: keynode }
      edges: { "k25>B": keynode }
      focus: [k25, B]
      verdict: 位置25の次は40のB。担当は時計回りの次のサーバー
    - short: 一周して戻る
      nodes: { k85: keynode, k50: keynode }
      edges: { "k85>A": keynode, "k50>C": keynode }
      focus: [k85, A]
      verdict: 85の次は一周して10のA。50のキーは70のCが担当
    - short: Dを追加
      nodes: { D: added, k50: moved }
      edges: { "k50>D": moved }
      focus: [D, k50]
      verdict: 位置55にDを足すと、50のキーの担当はCからDへ変わる
    - short: 移動量
      focus: [k25, k85]
      callout: { value: "隣の区間だけ", label: 移動するキー }
      verdict: ○ 25と85のキーは無関係のまま。台数変更の影響が局所化する
  summary: 円環と「時計回りの次」という規則で、追加・削除時のキー移動を隣の区間だけに抑える。
tips:
  - サーバーごとに複数位置へ置く仮想ノードで、担当量の偏りをならすのが定石
  - ハッシュが偏ると区間ごとの負荷も偏る。分布の均一さが前提になる
  - 担当が変わるキーは移行処理が要る。切り替え手順まで含めて設計する
---

## 概要

一貫性ハッシュ(Consistent Hashing)は、分散キャッシュや分散DBで「どのキーをどのサーバーが担当するか」を決める方式。サーバーとキーをハッシュ値の円環上に置き、キーは時計回りで次に現れるサーバーが担当する。

## 仕組み

- キーのハッシュ位置から時計回りに進み、最初に出会うサーバーが担当になる
- サーバーを追加すると、その位置の手前の区間のキーだけ担当が変わる。削除でも同様に、影響は隣の区間に閉じる
- 剰余で振り分ける方式(ハッシュ値を台数で割る)は、台数が変わるとほぼ全キーの担当が変わってしまう
- 仮想ノード(1台を複数位置に置く)で、担当区間の偏りをならす

```python
from bisect import bisect_left

ring = [(10, "A"), (40, "B"), (70, "C")]  # (位置, サーバー)

def owner(h):
    positions = [p for p, _ in ring]
    return ring[bisect_left(positions, h) % len(ring)][1]

print([owner(h) for h in (5, 25, 55, 85)])  # ['A', 'B', 'C', 'A']
```

## つまずきやすい点

- 「移動がゼロになる」わけではない。変わるのは隣の区間分だけで、それでも移行処理は必要
- サーバーが少ないと区間の大きさがばらつき、負荷が偏る。仮想ノードなしでは偏りが目立つ
- レプリケーション(複製を次のサーバーにも置く)と組み合わせることが多いが、担当決定とは別の仕組み

## まとめ

円環上に置いて「次のサーバーが担当」という規則だけで、台数変更時の再配置を局所化できる。分散システムの担当決めの基本形。
