---
name: "Resample SOPの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "曲線の上の点を、等間隔に並べ直す。沿わせる配置や掃引の前処理に使う。"
operationSteps:
  - label: "曲線を用意する"
    note: "点の間隔がばらついた曲線を用意する"
  - label: "Resampleノードをつなぐ"
    note: "曲線をResampleの入力へつなぐ"
  - label: "区間の長さを決める"
    note: "点と点の間隔の目標を設定する"
  - label: "点の並びを確認する"
    note: "間隔がそろい、曲線の形が保たれているか見る"
  - label: "点に沿わせて使う"
    note: "等間隔の点に物を並べたり、断面を掃引したりする"
visual:
  kind: graph
  question: "Resampleで、曲線の点の間隔はどうなる?"
  legend:
    - { key: old, label: "元の点", tone: gray, mark: "元" }
    - { key: new, label: "並べ直した点", tone: green, mark: "新" }
  nodes:
    - { id: p0, label: "P0", x: 5, y: 70 }
    - { id: p1, label: "P1", x: 18, y: 45 }
    - { id: p2, label: "P2", x: 60, y: 30 }
    - { id: p3, label: "P3", x: 95, y: 55 }
    - { id: q0, label: "Q0", x: 5, y: 70, hidden: true }
    - { id: q1, label: "Q1", x: 20, y: 45, hidden: true }
    - { id: q2, label: "Q2", x: 46, y: 35, hidden: true }
    - { id: q3, label: "Q3", x: 71, y: 38, hidden: true }
    - { id: q4, label: "Q4", x: 95, y: 55, hidden: true }
  edges:
    - { from: p0, to: p1 }
    - { from: p1, to: p2 }
    - { from: p2, to: p3 }
    - { from: q0, to: q1 }
    - { from: q1, to: q2 }
    - { from: q2, to: q3 }
    - { from: q3, to: q4 }
  steps:
    - short: "元の曲線"
      nodes: { p0: old, p1: old, p2: old, p3: old }
      verdict: "元の点は4つ。間隔がばらついている"
    - short: "つなぐ"
      focus: [p1, p2]
      verdict: "Resampleをつなぐ。形は曲線のまま、点だけを並べ直す"
    - short: "区間を決める"
      nodes: { q0: new, q1: new, q2: new, q3: new, q4: new }
      verdict: "区間の長さを決めると、元の点(灰)と並べて等間隔の新しい点が5つ並ぶ"
    - short: "並びを確認"
      focus: [q1, q2, q3]
      verdict: "始点と終点は元の位置のまま、途中の間隔がそろう"
    - short: "沿わせる"
      nodes: { q0: new, q1: new, q2: new, q3: new, q4: new }
      verdict: "○ 等間隔の点に並べれば、配置の密度が場所で変わらない"
  summary: "Resampleは曲線の形を保ち、点の間隔だけをそろえる。区間を短くするほど点は増える。"
tips:
  - "区間を短くしすぎると点が増えすぎるので、並べる物の大きさから逆算する"
  - "鋭く曲がる場所は点の置き方で形が鈍ることがあるので、角の付近を確認する"
  - "元の点のアトリビュートが新しい点へどう移るかは、使う前に数値で確かめる"
---

## 概要

**Resample SOP**は、曲線の上の点を等間隔に並べ直すノード。曲線に沿って物を並べるとき、間隔がばらついていると密度が偏るため、先にそろえる。

## 仕組み

| 項目 | 意味 |
| --- | --- |
| 区間の長さ | 点と点の間隔の目標 |
| 始点・終点 | 元の曲線の端が保たれる |
| 点の数 | 曲線の長さ ÷ 区間の長さでほぼ決まる |

曲線そのものの形は変わらず、点の置き方だけが変わる。区間を半分にすれば、点の数はおよそ2倍になる。

## つまずきやすい点

- 区間が長すぎると、曲がりが粗く表れて形が鈍る
- 曲線の長さが変わる作りでは、点の数も連れて変わる。下流が点数に依存していないか確認する
- 元の点に付けたアトリビュートは、新しい点へ補間されて移る。意図どおりか確認する

## 操作例

1. Curveなどで曲線を描く。点の間隔はばらついていてよい
2. Resample SOPをつなぎ、区間の長さを設定する
3. 点が等間隔に並んだことを確認する
4. その点にCopy to Pointsで物を並べると、均一な配置になる
